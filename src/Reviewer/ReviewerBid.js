import * as React from 'react';
import { Button, Group, Paper, SegmentedControl, Table, Text } from '@mantine/core';
import { TbDownload, TbEye, TbEyeOff, TbGavel } from 'react-icons/tb';
import {
  getPendingPapers,
  addToBlackListAPI,
  getBanPapers,
  DeleteFromBlackListAPI,
  addToBidAPI,
  getTotalPendingPapers,
  getTotalBanPapers,
} from './Axios';
import { dateFormat, downloadFile, fullName } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { TablePagination } from '../components/TablePagination';
import { confirmAction, notifySuccess } from '../components/feedback';

function ReviewerBid() {
  const [displayPapers, setDisplayPaper] = React.useState([]);
  const [status, setStatus] = React.useState('bid');
  const id = sessionStorage.getItem('id');
  const [loading, setLoading] = React.useState(true);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPaper, setTotalPaper] = React.useState(0);

  const changeStatus = (stat) => {
    setStatus(stat);
    setCurrentPage(1);
  };

  React.useEffect(() => {
    const fetchTotalPaper = async () => {
      setTotalPaper(status === 'bid' ? await getTotalPendingPapers() : await getTotalBanPapers());
    };
    fetchTotalPaper();
  }, [status]);

  React.useEffect(() => {
    const fetchData = async () => {
      setDisplayPaper(status === 'bid' ? await getPendingPapers(currentPage) : await getBanPapers(currentPage));
      setLoading(false);
    };
    setLoading(true);
    fetchData();
  }, [status, currentPage]);

  const remove = (paperID) => setDisplayPaper((prev) => prev.filter((i) => parseInt(i.paperID) !== parseInt(paperID)));

  // Same payloads the old hidden-input forms sent.
  const blacklistFor = (paper) => ({ reviewer: { reviewerID: id }, paper: { paperID: paper.paperID } });

  const addToBid = (paper) =>
    confirmAction({
      title: 'Bid on this paper?',
      message: `"${paper.paperInfo.title}" — the conference chair will review your bid.`,
      confirmLabel: 'Place bid',
      color: 'green',
      onConfirm: async () => {
        const bid = { paper: { paperID: paper.paperID }, reviewer: { reviewerID: id }, status: '' };
        notifySuccess(await addToBidAPI(bid), 'Bid placed');
        remove(paper.paperID);
      },
    });

  const addToBlackList = (paper) =>
    confirmAction({
      title: 'Hide this paper?',
      message: 'It will move to your Hidden list. You can show it again later.',
      confirmLabel: 'Hide',
      color: 'red',
      onConfirm: async () => {
        await addToBlackListAPI(blacklistFor(paper));
        remove(paper.paperID);
      },
    });

  const deleteFromBlackList = (paper) =>
    confirmAction({
      title: 'Show this paper again?',
      message: 'It will move back to the papers available for bidding.',
      confirmLabel: 'Show',
      onConfirm: async () => {
        await DeleteFromBlackListAPI(blacklistFor(paper));
        remove(paper.paperID);
      },
    });

  const rows = displayPapers.map((paper) => (
    <Table.Tr key={paper.paperID}>
      <Table.Td>
        <Text fw={600} size="sm">
          {paper.paperInfo.title}
        </Text>
      </Table.Td>
      <Table.Td style={{ whiteSpace: 'nowrap' }}>{dateFormat(paper.paperInfo.upload)}</Table.Td>
      <Table.Td>{fullName(paper)}</Table.Td>
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          {status === 'bid' ? (
            <>
              <Button size="xs" variant="light" leftSection={<TbDownload size={14} />} onClick={() => downloadFile(paper.paperID)}>
                Download
              </Button>
              <Button size="xs" variant="light" color="green" leftSection={<TbGavel size={14} />} onClick={() => addToBid(paper)}>
                Bid
              </Button>
              <Button size="xs" variant="light" color="red" leftSection={<TbEyeOff size={14} />} onClick={() => addToBlackList(paper)}>
                Hide
              </Button>
            </>
          ) : (
            <Button size="xs" variant="light" leftSection={<TbEye size={14} />} onClick={() => deleteFromBlackList(paper)}>
              Show
            </Button>
          )}
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <PageHeader title="Bid Papers" description="Choose the papers you would like to review." />
      <SegmentedControl
        mb="md"
        value={status}
        onChange={changeStatus}
        data={[
          { label: 'Available', value: 'bid' },
          { label: 'Hidden', value: 'hide' },
        ]}
      />
      {loading ? (
        <LoadingState />
      ) : displayPapers.length === 0 ? (
        <EmptyState message={status === 'bid' ? 'No papers available to bid on' : 'No hidden papers'} />
      ) : (
        <>
          <Paper withBorder radius="md">
            <Table.ScrollContainer minWidth={720}>
              <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Title</Table.Th>
                    <Table.Th>Uploaded</Table.Th>
                    <Table.Th>Author</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>{rows}</Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Paper>
          <TablePagination total={totalPaper} page={currentPage} onChange={setCurrentPage} />
        </>
      )}
    </>
  );
}

export default ReviewerBid;
