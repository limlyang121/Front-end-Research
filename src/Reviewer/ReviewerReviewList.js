import * as React from 'react';
import { Link } from 'react-router-dom';
import { Button, Group, Paper, Rating, SegmentedControl, Table, Text, Tooltip } from '@mantine/core';
import { TbDownload, TbEdit, TbStar } from 'react-icons/tb';
import { getAcceptedBidAPI, getMyReviewsAPI, getMyTotalReviewsAPI, getTotalAcceptedBidAPI } from './Axios';
import { dateFormat, downloadFile } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { TablePagination } from '../components/TablePagination';
import { StatusBadge } from '../components/StatusBadge';

function ReviewerReviewList() {
  const [status, setStatus] = React.useState('Pending');
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalData, setTotalData] = React.useState(0);

  const changeList = (stat) => {
    setStatus(stat);
    setCurrentPage(1);
    setLoading(true);
  };

  React.useEffect(() => {
    const fetchTotalData = async () => {
      try {
        setTotalData(status === 'Pending' ? await getTotalAcceptedBidAPI() : await getMyTotalReviewsAPI());
      } catch (error) {
        console.error('Error fetching total data: ', error);
      }
    };
    fetchTotalData();
  }, [status]);

  React.useEffect(() => {
    const fetchMyData = async () => {
      setLoading(true);
      try {
        setData(status === 'Pending' ? await getAcceptedBidAPI(currentPage) : await getMyReviewsAPI(currentPage));
      } catch (error) {
        console.error('Error fetching data: ', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyData();
  }, [status, currentPage]);

  const pendingTable = () => (
    <>
      <Table.Thead>
        <Table.Tr>
          <Table.Th w={120}>Bid status</Table.Th>
          <Table.Th>Title</Table.Th>
          <Table.Th>Filename</Table.Th>
          <Table.Th>Actions</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {data.map((bid) => (
          <Table.Tr key={bid.bidID}>
            <Table.Td>
              <StatusBadge status={bid.status} />
            </Table.Td>
            <Table.Td>
              <Text fw={600} size="sm">
                {bid.paper.paperInfo.title}
              </Text>
            </Table.Td>
            <Table.Td>
              <Text size="sm" c="dimmed">
                {bid.paper.paperInfo.filename}
              </Text>
            </Table.Td>
            <Table.Td>
              <Group gap="xs" wrap="nowrap">
                <Button size="xs" variant="light" color="green" leftSection={<TbStar size={14} />} component={Link} to={`/reviewer/review/${bid.bidID}/new`}>
                  Review
                </Button>
                <Button size="xs" variant="light" leftSection={<TbDownload size={14} />} onClick={() => downloadFile(bid.paper.paperID)}>
                  Download
                </Button>
              </Group>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </>
  );

  const reviewedTable = () => (
    <>
      <Table.Thead>
        <Table.Tr>
          <Table.Th w={140}>My rating</Table.Th>
          <Table.Th w={140}>Review date</Table.Th>
          <Table.Th>Title</Table.Th>
          <Table.Th>Actions</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {data.map((review) => (
          <Table.Tr key={review.reviewID}>
            <Table.Td>
              <Rating value={Number(review.rate)} readOnly size="sm" />
            </Table.Td>
            <Table.Td style={{ whiteSpace: 'nowrap' }}>{dateFormat(review.reviewDate)}</Table.Td>
            <Table.Td>
              <Text fw={600} size="sm">
                {review.bid.paper.paperInfo.title}
              </Text>
            </Table.Td>
            <Table.Td>
              {review.bid.paper.status === 'Pending' ? (
                <Button size="xs" variant="light" leftSection={<TbEdit size={14} />} component={Link} to={`/reviewer/review/${review.reviewID}/edit`}>
                  Edit review
                </Button>
              ) : (
                <Tooltip label="Paper is ready to be accepted/rejected">
                  <span>
                    <Button size="xs" variant="light" leftSection={<TbEdit size={14} />} disabled>
                      Edit review
                    </Button>
                  </span>
                </Tooltip>
              )}
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </>
  );

  return (
    <>
      <PageHeader title="Review List" description="Papers you have been allocated, and the reviews you have written." />
      <SegmentedControl
        mb="md"
        value={status}
        onChange={changeList}
        data={[
          { label: 'To review', value: 'Pending' },
          { label: 'Reviewed', value: 'Complete' },
        ]}
      />
      {loading ? (
        <LoadingState />
      ) : data.length === 0 ? (
        <EmptyState message={status === 'Pending' ? 'Nothing to review right now' : 'No reviews yet'} />
      ) : (
        <>
          <Paper withBorder radius="md">
            <Table.ScrollContainer minWidth={720}>
              <Table striped highlightOnHover verticalSpacing="sm">
                {status === 'Pending' ? pendingTable() : reviewedTable()}
              </Table>
            </Table.ScrollContainer>
          </Paper>
          <TablePagination total={totalData} page={currentPage} onChange={setCurrentPage} />
        </>
      )}
    </>
  );
}

export default ReviewerReviewList;
