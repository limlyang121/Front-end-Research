import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Group, Paper, SegmentedControl, Table, Text } from '@mantine/core';
import { TbEdit, TbEye, TbPlus, TbUserCheck, TbUserX } from 'react-icons/tb';
import { deactivationAccount, getAllNonActiveUsers, getAllUsers, activateAccountAPI, getTotalUsers } from './adminAxios';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { TablePagination } from '../components/TablePagination';
import { confirmAction, notifySuccess } from '../components/feedback';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('active');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalUser, setTotalUser] = useState(0);
  const myID = parseInt(sessionStorage.getItem('id'));

  const getActive = useCallback(() => (status === 'active' ? 1 : 0), [status]);

  const changeList = (stat) => {
    setStatus(stat);
    setCurrentPage(1); // Reset to the first page when the status changes
  };

  useEffect(() => {
    const fetchTotalUser = async () => setTotalUser(await getTotalUsers(getActive()));
    fetchTotalUser();
  }, [status, getActive]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const response = status === 'active' ? await getAllUsers(currentPage) : await getAllNonActiveUsers(currentPage);
      setUsers(response);
      setLoading(false);
    };
    fetchData();
  }, [status, currentPage]);

  const removeFromList = (id) => setUsers((prev) => prev.filter((user) => user.id !== id));

  const deactivateAccount = (user) =>
    confirmAction({
      title: 'Deactivate account?',
      message: `${user.userName} will no longer be able to log in.`,
      confirmLabel: 'Deactivate',
      color: 'red',
      onConfirm: async () => {
        notifySuccess(await deactivationAccount(user.id));
        removeFromList(user.id);
      },
    });

  const activateAccount = (user) =>
    confirmAction({
      title: 'Activate account?',
      message: `${user.userName} will be able to log in again.`,
      confirmLabel: 'Activate',
      color: 'green',
      onConfirm: async () => {
        notifySuccess(await activateAccountAPI(user.id));
        removeFromList(user.id);
      },
    });

  // You can't deactivate yourself, so your own account isn't listed (it used to render as an empty row).
  const visibleUsers = users.filter((user) => user.id !== myID);

  const rows = visibleUsers.map((user) => (
    <Table.Tr key={user.id}>
      <Table.Td>{user.userdetails.firstName}</Table.Td>
      <Table.Td>{user.userdetails.lastName}</Table.Td>
      <Table.Td>
        <Text size="sm" ff="monospace">
          {user.userName}
        </Text>
      </Table.Td>
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          {status === 'active' ? (
            <>
              <Button size="xs" variant="light" leftSection={<TbEye size={14} />} component={Link} to={`/admin/users/read/${user.id}`}>
                Read
              </Button>
              <Button size="xs" variant="light" leftSection={<TbEdit size={14} />} component={Link} to={`/admin/users/form/${user.id}`}>
                Edit
              </Button>
              <Button size="xs" variant="light" color="red" leftSection={<TbUserX size={14} />} onClick={() => deactivateAccount(user)}>
                Deactivate
              </Button>
            </>
          ) : (
            <Button size="xs" variant="light" color="green" leftSection={<TbUserCheck size={14} />} onClick={() => activateAccount(user)}>
              Activate
            </Button>
          )}
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <PageHeader
        title="User Accounts"
        description="Create, edit and deactivate the people who use the system."
        actions={
          <Button leftSection={<TbPlus size={16} />} component={Link} to="/admin/users/form/new">
            Add user
          </Button>
        }
      />
      <SegmentedControl
        mb="md"
        value={status}
        onChange={changeList}
        data={[
          { label: 'Active', value: 'active' },
          { label: 'Deactivated', value: 'nonactive' },
        ]}
      />
      {loading ? (
        <LoadingState />
      ) : visibleUsers.length === 0 ? (
        <EmptyState message="No users to display" />
      ) : (
        <>
          <Paper withBorder radius="md">
            <Table.ScrollContainer minWidth={640}>
              <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>First name</Table.Th>
                    <Table.Th>Last name</Table.Th>
                    <Table.Th>Username</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>{rows}</Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Paper>
          <TablePagination total={totalUser} page={currentPage} onChange={setCurrentPage} />
        </>
      )}
    </>
  );
};

export default UserList;
