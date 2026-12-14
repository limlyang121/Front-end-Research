import * as React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, Group, Paper, Table, Tooltip } from '@mantine/core';
import { TbArrowBackUp, TbGavel } from 'react-icons/tb';
import { fetchAllBidsByPaperIDAPI } from './Axios';
import { deleteFromBidAPI } from '../Reviewer/Axios';
import { dateFormat, fullNameDetails } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { confirmAction, notifySuccess } from '../components/feedback';

function ConferenceCheckReviewerBidProcess() {
  const [bidList, setBidsList] = React.useState([]);
  const { id } = useParams();
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchAllBidsByPaperID = async () => {
      setBidsList(await fetchAllBidsByPaperIDAPI(id));
      setLoading(false);
    };
    setLoading(true);
    fetchAllBidsByPaperID();
  }, [id]);

  const deleteBid = (bid) =>
    confirmAction({
      title: 'Remove this bid?',
      message: `${fullNameDetails(bid.reviewer.userdetails)} will no longer review this paper. This cannot be undone.`,
      confirmLabel: 'Remove bid',
      color: 'red',
      onConfirm: async () => {
        notifySuccess(await deleteFromBidAPI(bid.bidID));
        setBidsList((prev) => prev.filter((i) => i.bidID !== bid.bidID));
      },
    });

  const allComplete = bidList.every((item) => item.status === 'Complete');

  const rows = bidList.map((bid) => (
    <Table.Tr key={bid.bidID}>
      <Table.Td>{fullNameDetails(bid.reviewer.userdetails)}</Table.Td>
      <Table.Td style={{ whiteSpace: 'nowrap' }}>{dateFormat(bid.paper.paperInfo.upload)}</Table.Td>
      <Table.Td style={{ whiteSpace: 'nowrap' }}>{dateFormat(bid.bidDate)}</Table.Td>
      <Table.Td>
        <StatusBadge status={bid.status} />
      </Table.Td>
      <Table.Td>
        {bid.status === 'Complete' ? (
          <Tooltip label="Review already completed">
            <span>
              <Button size="xs" variant="light" color="red" leftSection={<TbArrowBackUp size={14} />} disabled>
                Unbid
              </Button>
            </span>
          </Tooltip>
        ) : (
          <Button size="xs" variant="light" color="red" leftSection={<TbArrowBackUp size={14} />} onClick={() => deleteBid(bid)}>
            Unbid
          </Button>
        )}
      </Table.Td>
    </Table.Tr>
  ));

  const decideButton = (
    <Button leftSection={<TbGavel size={16} />} component={Link} to={`/conference/papers/${id}/reviews/Ready`} disabled={!allComplete}>
      Accept/Reject
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Bid Status"
        description="Reviewers allocated to this paper and their progress."
        actions={
          allComplete ? (
            decideButton
          ) : (
            <Tooltip label="All reviews must be complete first">
              <span>{decideButton}</span>
            </Tooltip>
          )
        }
      />
      {loading ? (
        <LoadingState />
      ) : bidList.length === 0 ? (
        <EmptyState message="No bids for this paper" />
      ) : (
        <Paper withBorder radius="md">
          <Table.ScrollContainer minWidth={720}>
            <Table striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Reviewer</Table.Th>
                  <Table.Th>Paper uploaded</Table.Th>
                  <Table.Th>Bid date</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Action</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>{rows}</Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Paper>
      )}
      <Group mt="md">
        <Button variant="default" component={Link} to="/conference/papers/ready">
          Back to Publication
        </Button>
      </Group>
    </>
  );
}

export default ConferenceCheckReviewerBidProcess;
