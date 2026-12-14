import * as React from 'react';
import { Button, Group, Paper, SegmentedControl, Table, Text } from '@mantine/core';
import { TbCheck, TbRestore, TbX } from 'react-icons/tb';
import { AcceptBidAPI, cancelBidAPI, fetchPendingBidsAPI, RejectBidAPI } from './Axios';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { confirmAction, notifySuccess } from '../components/feedback';

const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function ConferenceReviewerBid() {
  const [bids, setBids] = React.useState([]);
  const [status, setStatus] = React.useState('Pending');
  const [sort, setSort] = React.useState('id');
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchBidsByStatus = async () => {
      setBids(await fetchPendingBidsAPI(status));
      setLoading(false);
    };
    setLoading(true);
    fetchBidsByStatus();
  }, [status]);

  // "Date" sorts by bid ID (the order bids were made), as before.
  const sortedBids = React.useMemo(
    () =>
      [...bids].sort((a, b) =>
        sort === 'title' ? compare(a.paper.paperInfo.title, b.paper.paperInfo.title) : compare(a.bidID, b.bidID)
      ),
    [bids, sort]
  );

  const fullNameBid = (bid) => bid.reviewer.userdetails.firstName + ' ' + bid.reviewer.userdetails.lastName;
  const fullNamePaper = (bid) => bid.paper.paperInfo.authorID.firstName + ' ' + bid.paper.paperInfo.authorID.lastName;

  const ACTIONS = {
    Accept: { title: 'Accept this bid?', label: 'Accept', color: 'green', api: AcceptBidAPI },
    Reject: { title: 'Reject this bid?', label: 'Reject', color: 'red', api: RejectBidAPI },
    Pending: { title: 'Move this bid back to pending?', label: 'Move to pending', color: 'brand', api: cancelBidAPI },
  };

  const updateBid = (bid, action) => {
    const config = ACTIONS[action];
    confirmAction({
      title: config.title,
      message: `${fullNameBid(bid)} → "${bid.paper.paperInfo.title}". This updates the paper's bidding state.`,
      confirmLabel: config.label,
      color: config.color,
      onConfirm: async () => {
        notifySuccess(await config.api(bid.bidID));
        setBids((prev) => prev.filter((i) => i.bidID !== bid.bidID));
      },
    });
  };

  const renderActions = (bid) => {
    if (status === 'Pending') {
      return (
        <Group gap="xs" wrap="nowrap">
          <Button size="xs" variant="light" color="green" leftSection={<TbCheck size={14} />} onClick={() => updateBid(bid, 'Accept')}>
            Accept
          </Button>
          <Button size="xs" variant="light" color="red" leftSection={<TbX size={14} />} onClick={() => updateBid(bid, 'Reject')}>
            Reject
          </Button>
        </Group>
      );
    }
    return (
      <Button size="xs" variant="light" leftSection={<TbRestore size={14} />} onClick={() => updateBid(bid, 'Pending')}>
        Move to pending
      </Button>
    );
  };

  const rows = sortedBids.map((bid) => (
    <Table.Tr key={bid.bidID}>
      <Table.Td>{fullNamePaper(bid)}</Table.Td>
      <Table.Td>{fullNameBid(bid)}</Table.Td>
      <Table.Td>
        <Text fw={600} size="sm">
          {bid.paper.paperInfo.title}
        </Text>
      </Table.Td>
      <Table.Td>{renderActions(bid)}</Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <PageHeader title="Reviewer Bid" description="Decide which reviewers get to review which papers." />
      <Group justify="space-between" mb="md" gap="sm">
        <SegmentedControl
          value={status}
          onChange={setStatus}
          data={[
            { label: 'Pending', value: 'Pending' },
            { label: 'Accepted', value: 'Accept' },
            { label: 'Rejected', value: 'Reject' },
          ]}
        />
        <Group gap="xs">
          <Text size="sm" c="dimmed">
            Sort by
          </Text>
          <SegmentedControl
            size="xs"
            value={sort}
            onChange={setSort}
            data={[
              { label: 'Date', value: 'id' },
              { label: 'Title', value: 'title' },
            ]}
          />
        </Group>
      </Group>
      {loading ? (
        <LoadingState />
      ) : bids.length === 0 ? (
        <EmptyState message="No bids here" />
      ) : (
        <Paper withBorder radius="md">
          <Table.ScrollContainer minWidth={720}>
            <Table striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Author</Table.Th>
                  <Table.Th>Reviewer</Table.Th>
                  <Table.Th>Title</Table.Th>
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

export default ConferenceReviewerBid;
