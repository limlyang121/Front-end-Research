import * as React from 'react';
import { Paper, SegmentedControl, Table } from '@mantine/core';
import { closeBidToReadyPapersAPI, fetchCompletedPapersAPI, fetchPendingPaperAPI, fetchReadytoBePublishOrRejectAPI } from './Axios';
import BidData from './Component/BidData';
import PaperData from './Component/PaperData';
import HistoryData from './Component/HistoryData';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { confirmAction, notifySuccess } from '../components/feedback';

function ConferencePaperList() {
  const [paperList, setPaperList] = React.useState([]);
  const [bidList, setBidList] = React.useState([]);
  const [status, setStatus] = React.useState('Pending');
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchData = async () => {
      if (status === 'Ready') {
        setBidList(await fetchReadytoBePublishOrRejectAPI());
        setPaperList([]);
      } else {
        setPaperList(status === 'Pending' ? await fetchPendingPaperAPI() : await fetchCompletedPapersAPI());
        setBidList([]);
      }
      setLoading(false);
    };
    setLoading(true);
    fetchData();
  }, [status]);

  const closeBidding = (paper) =>
    confirmAction({
      title: 'Close bidding?',
      message: `Reviewers will no longer be able to bid on "${paper.paperInfo.title}".`,
      confirmLabel: 'Close bidding',
      onConfirm: async () => {
        notifySuccess(await closeBidToReadyPapersAPI(paper.paperID));
        setPaperList((prev) => prev.filter((i) => i.paperID !== paper.paperID));
      },
    });

  const rows = status === 'Ready' ? bidList : paperList;

  return (
    <>
      <PageHeader title="Publication" description="Close bidding, check reviews, and accept or reject papers." />
      <SegmentedControl
        mb="md"
        value={status}
        onChange={setStatus}
        data={[
          { label: 'Bidding open', value: 'Pending' },
          { label: 'Ready to decide', value: 'Ready' },
          { label: 'History', value: 'History' },
        ]}
      />
      {loading ? (
        <LoadingState />
      ) : rows.length === 0 ? (
        <EmptyState message="No papers here" />
      ) : (
        <Paper withBorder radius="md">
          <Table.ScrollContainer minWidth={760}>
            <Table striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Title</Table.Th>
                  <Table.Th>Uploaded</Table.Th>
                  <Table.Th>Author</Table.Th>
                  {status === 'Pending' && <Table.Th ta="center">Reviewed times</Table.Th>}
                  {status === 'History' && <Table.Th>Status</Table.Th>}
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {status === 'Pending' && <PaperData paperList={paperList} closeBidding={closeBidding} />}
                {status === 'Ready' && <BidData paperList={bidList} />}
                {status === 'History' && <HistoryData paperList={paperList} />}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Paper>
      )}
    </>
  );
}

export default ConferencePaperList;
