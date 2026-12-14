import * as React from 'react';
import { Link } from 'react-router-dom';
import { Button, Group, Paper, SegmentedControl, Table, Text } from '@mantine/core';
import { TbArrowBackUp, TbDownload, TbStar } from 'react-icons/tb';
import { deleteFromBidAPI, getBidByStatus } from './Axios';
import { downloadFile } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { confirmAction, notifySuccess } from '../components/feedback';

function ReviewerBidStatus() {
  const [myBid, setBids] = React.useState([]);
  const [status, setStatus] = React.useState('Pending');
  const id = sessionStorage.getItem('id');
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchBidData = async () => {
      setBids(await getBidByStatus(id, status));
      setLoading(false);
    };
    setLoading(true);
    fetchBidData();
  }, [id, status]);

  const deleteFromBid = (bid) =>
    confirmAction({
      title: 'Withdraw this bid?',
      message: 'You can bid again later if bidding is still open.',
      confirmLabel: 'Withdraw bid',
      color: 'red',
      onConfirm: async () => {
        notifySuccess(await deleteFromBidAPI(bid.bidID), 'Bid withdrawn');
        setBids((prev) => prev.filter((i) => parseInt(i.bidID) !== parseInt(bid.bidID)));
      },
    });

  const renderActions = (bid) => {
    if (status === 'Pending') {
      return (
        <Group gap="xs" wrap="nowrap">
          <Button size="xs" variant="light" leftSection={<TbDownload size={14} />} onClick={() => downloadFile(bid.paper.paperID)}>
            Download
          </Button>
          <Button size="xs" variant="light" color="red" leftSection={<TbArrowBackUp size={14} />} onClick={() => deleteFromBid(bid)}>
            Unbid
          </Button>
        </Group>
      );
    }
    if (status === 'Accept') {
      return (
        <Button size="xs" variant="light" color="green" leftSection={<TbStar size={14} />} component={Link} to={`/reviewer/review/${bid.bidID}/new`}>
          Review it
        </Button>
      );
    }
    return (
      <Text size="sm" c="red">
        You were not selected to review this paper
      </Text>
    );
  };

  const rows = myBid.map((bid) => (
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
      <Table.Td>{renderActions(bid)}</Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <PageHeader title="Bid Status" description="Papers you have bid on and what the conference chair decided." />
      <SegmentedControl
        mb="md"
        value={status}
        onChange={setStatus}
        data={[
          { label: 'Pending', value: 'Pending' },
          { label: 'Accepted', value: 'Accept' },
          { label: 'Rejected', value: 'Reject' },
        ]}
      />
      {loading ? (
        <LoadingState />
      ) : myBid.length === 0 ? (
        <EmptyState message="No bids here" />
      ) : (
        <Paper withBorder radius="md">
          <Table.ScrollContainer minWidth={720}>
            <Table striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th w={120}>Status</Table.Th>
                  <Table.Th>Title</Table.Th>
                  <Table.Th>Filename</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>{rows}</Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Paper>
      )}
    </>
  );
}

export default ReviewerBidStatus;
