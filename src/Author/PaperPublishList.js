import * as React from 'react';
import { Link } from 'react-router-dom';
import { Button, Group, Paper, SegmentedControl, Select, Table, Text } from '@mantine/core';
import { TbDownload, TbStar } from 'react-icons/tb';
import { getMyPublishPapersAPI, getMyTotalPublishPapersAPI } from './Axios';
import { dateFormat, downloadFile, fullNameDetails } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { TablePagination } from '../components/TablePagination';
import { StatusBadge } from '../components/StatusBadge';

const DATE_OPTIONS = [
  { value: '0', label: 'Any time' },
  { value: '30', label: 'Last month' },
  { value: '90', label: 'Last 3 months' },
  { value: '365', label: 'Last year' },
];

function PaperPublishList() {
  const [myPapers, setPapers] = React.useState([]);
  const [status, setStatus] = React.useState('All');
  const [dateLimit, setDateLimit] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [totalpapers, setTotalPapers] = React.useState(0);
  const [currentPage, setCurrentPage] = React.useState(1);

  React.useEffect(() => {
    const fetchData = async () => setTotalPapers(await getMyTotalPublishPapersAPI());
    fetchData();
  }, []);

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setPapers(await getMyPublishPapersAPI(currentPage));
      setLoading(false);
    };
    fetchData();
  }, [currentPage]);

  const getDayDifferent = (paper) => {
    const diffTime = Math.abs(new Date() - new Date(paper.paperInfo.upload).getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Same filters as before, applied to the current page; rows that don't match are left out.
  const visiblePapers = myPapers.filter(
    (paper) => (getDayDifferent(paper) <= dateLimit || dateLimit === 0) && (paper.status === status || status === 'All')
  );

  const rows = visiblePapers.map((paper) => (
    <Table.Tr key={paper.paperID}>
      <Table.Td>
        <Text fw={600} size="sm">
          {paper.paperInfo.title}
        </Text>
      </Table.Td>
      <Table.Td>{fullNameDetails(paper.paperInfo.authorID)}</Table.Td>
      <Table.Td style={{ whiteSpace: 'nowrap' }}>{dateFormat(paper.paperInfo.upload)}</Table.Td>
      <Table.Td>
        <StatusBadge status={paper.status} />
      </Table.Td>
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          <Button size="xs" variant="light" leftSection={<TbStar size={14} />} component={Link} to={`/author/papers/${paper.paperID}/review`}>
            Check review
          </Button>
          <Button size="xs" variant="light" leftSection={<TbDownload size={14} />} onClick={() => downloadFile(paper.paperID)}>
            Download
          </Button>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <PageHeader title="Publication" description="Your papers that have been accepted or rejected." />
      <Group justify="space-between" align="flex-end" mb="md" gap="sm">
        <SegmentedControl
          value={status}
          onChange={setStatus}
          data={[
            { label: 'All', value: 'All' },
            { label: 'Accepted', value: 'Accept' },
            { label: 'Rejected', value: 'Reject' },
          ]}
        />
        <Select
          label="Uploaded"
          data={DATE_OPTIONS}
          value={String(dateLimit)}
          onChange={(value) => setDateLimit(parseInt(value))}
          allowDeselect={false}
          w={200}
        />
      </Group>
      {loading ? (
        <LoadingState />
      ) : myPapers.length === 0 ? (
        <EmptyState message="No published papers yet" />
      ) : (
        <>
          {visiblePapers.length === 0 ? (
            <EmptyState message="No papers match these filters" />
          ) : (
            <Paper withBorder radius="md">
              <Table.ScrollContainer minWidth={760}>
                <Table striped highlightOnHover verticalSpacing="sm">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Title</Table.Th>
                      <Table.Th>Author</Table.Th>
                      <Table.Th>Uploaded</Table.Th>
                      <Table.Th>Status</Table.Th>
                      <Table.Th>Actions</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>{rows}</Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            </Paper>
          )}
          <TablePagination total={totalpapers} page={currentPage} onChange={setCurrentPage} />
        </>
      )}
    </>
  );
}

export default PaperPublishList;
