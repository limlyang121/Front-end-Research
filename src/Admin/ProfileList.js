import * as React from 'react';
import { Link } from 'react-router-dom';
import { Button, Group, Paper, Table, Text } from '@mantine/core';
import { TbEdit, TbPlus, TbTrash } from 'react-icons/tb';
import { deleteRole, getAllRoles } from './adminAxios';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { confirmAction, notifySuccess } from '../components/feedback';

function ProfileList() {
  const [roles, setRoles] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchRole = async () => {
      setRoles(await getAllRoles());
      setLoading(false);
    };
    setLoading(true);
    fetchRole();
  }, []);

  const remove = (name) =>
    confirmAction({
      title: 'Delete role?',
      message: `The role "${name}" will be removed.`,
      confirmLabel: 'Delete',
      color: 'red',
      onConfirm: async () => {
        const response = await deleteRole(name);
        if (typeof response === 'string' && response) notifySuccess(response);
        setRoles((prev) => prev.filter((i) => i.role !== name));
      },
    });

  const rows = roles.map((role) => (
    <Table.Tr key={role.role}>
      <Table.Td>
        <Text fw={600} size="sm">
          {role.role}
        </Text>
      </Table.Td>
      <Table.Td>{role.desc}</Table.Td>
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          <Button size="xs" variant="light" leftSection={<TbEdit size={14} />} component={Link} to={`/admin/roles/form/${role.role}`}>
            Edit
          </Button>
          <Button size="xs" variant="light" color="red" leftSection={<TbTrash size={14} />} onClick={() => remove(role.role)}>
            Delete
          </Button>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <PageHeader
        title="User Profiles"
        description="Roles that can be given to user accounts."
        actions={
          <Button leftSection={<TbPlus size={16} />} component={Link} to="/admin/roles/form/new">
            Add role
          </Button>
        }
      />
      {loading ? (
        <LoadingState />
      ) : roles.length === 0 ? (
        <EmptyState message="No roles to display" />
      ) : (
        <Paper withBorder radius="md">
          <Table.ScrollContainer minWidth={560}>
            <Table striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th w="20%">Role</Table.Th>
                  <Table.Th>Description</Table.Th>
                  <Table.Th w={200}>Actions</Table.Th>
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

export default ProfileList;
