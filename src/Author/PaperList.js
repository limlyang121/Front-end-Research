import * as React from 'react';
import { Link } from 'react-router-dom';
import { Button, Group, Paper, Table, Text, Tooltip } from '@mantine/core';
import { TbDownload, TbEdit, TbEye, TbPlus, TbTrash } from 'react-icons/tb';
import { getMyPapers, deletePapers, getMyTotalPapers } from './Axios';
import { dateFormat, downloadFile } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { TablePagination } from '../components/TablePagination';
import { confirmAction, notifySuccess } from '../components/feedback';

function PaperList() {
  const [myPapers, setPapers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [totalPapers, setTotalPapers] = React.useState(0);
  const [currentPage, setCurrentPage] = React.useState(1);

  React.useEffect(() => {
    const fetchData = async () => setTotalPapers(await getMyTotalPapers());
    fetchData();
  }, []);

  React.useEffect(() => {
    setLoading(true);
    const fetchCurrentData = async () => {
      setPapers(await getMyPapers(currentPage));
      setLoading(false);
    };
    fetchCurrentData();
  }, [currentPage]);

  const remove = (paper) =>
    confirmAction({
      title: 'Delete paper?',
      message: `"${paper.paperInfo.title}" will be permanently deleted.`,
      confirmLabel: 'Delete',
      color: 'red',
      onConfirm: async () => {
        const response = await deletePapers(parseInt(paper.paperID));
        if (typeof response === 'string' && response) notifySuccess(response);
        setPapers((prev) => prev.filter((i) => i.paperID !== paper.paperID));
      },
    });

  const rows = myPapers.map((paper) => (
    <Table.Tr key={paper.paperID}>
      <Table.Td>
        <Text fw={600} size="sm">
          {paper.paperInfo.title}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text size="sm" c="dimmed">
          {paper.paperInfo.filename}
        </Text>
      </Table.Td>
      <Table.Td style={{ whiteSpace: 'nowrap' }}>{dateFormat(paper.paperInfo.upload)}</Table.Td>
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          <Button size="xs" variant="light" leftSection={<TbEye size={14} />} component={Link} to={`/author/papers/read/${paper.paperID}`}>
            Read
          </Button>
          <Button size="xs" variant="light" leftSection={<TbEdit size={14} />} component={Link} to={`/author/papers/form/${paper.paperID}`}>
            Edit
          </Button>
          <Button size="xs" variant="light" leftSection={<TbDownload size={14} />} onClick={() => downloadFile(paper.paperID)}>
            Download
          </Button>
          {paper.status === 'Pending' ? (
            <Button size="xs" variant="light" color="red" leftSection={<TbTrash size={14} />} onClick={() => remove(paper)}>
              Delete
            </Button>
          ) : (
            <Tooltip label="Can't delete: bidding is closed">
              <span>
                <Button size="xs" variant="light" color="red" leftSection={<TbTrash size={14} />} disabled>
                  Delete
                </Button>
              </span>
            </Tooltip>
          )}
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <PageHeader
        title="My Papers"
        description="Papers you have submitted."
        actions={
          <Button leftSection={<TbPlus size={16} />} component={Link} to="/author/papers/form/new">
            Add paper
          </Button>
        }
      />
      {loading ? (
        <LoadingState />
      ) : myPapers.length === 0 ? (
        <EmptyState message="No papers yet" description="Add a paper to submit it for review." />
      ) : (
        <>
          <Paper withBorder radius="md">
            <Table.ScrollContainer minWidth={760}>
              <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Title</Table.Th>
                    <Table.Th>Filename</Table.Th>
                    <Table.Th>Uploaded</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>{rows}</Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Paper>
          <TablePagination total={totalPapers} page={currentPage} onChange={setCurrentPage} />
        </>
      )}
    </>
  );
}

export default PaperList;
