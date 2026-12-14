import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Collapse, Group, Paper, PasswordInput, SimpleGrid, Stack, Text } from '@mantine/core';
import { TbKey } from 'react-icons/tb';
import { getUserByID, resetPasswordAPI } from './adminAxios';
import { displayErrorMessage } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { notifySuccess } from '../components/feedback';

export const DetailItem = ({ label, children }) => (
  <Stack gap={2}>
    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
      {label}
    </Text>
    <Text>{children || '—'}</Text>
  </Stack>
);

const UserRead = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showReset, setShowReset] = useState(false);
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setUser(await getUserByID(id));
      } catch (error) {
        displayErrorMessage(error, navigate, null);
        navigate('/admin/users');
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      notifySuccess(await resetPasswordAPI({ userID: id, password }));
    } catch (error) {
      displayErrorMessage(error, navigate, null);
    } finally {
      navigate('/admin/users');
    }
  };

  if (!user) return <LoadingState variant="page" />;
  const d = user.userdetails;

  return (
    <>
      <PageHeader title={`${d.firstName} ${d.lastName}`} description={`@${user.userName}`} />
      <Paper withBorder radius="md" p="xl" maw={720}>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
          <DetailItem label="Full name">{`${d.firstName} ${d.lastName}`}</DetailItem>
          <DetailItem label="Role">{user.role.role}</DetailItem>
          <DetailItem label="Email">{d.email}</DetailItem>
          <DetailItem label="Height">{d.height}</DetailItem>
          <DetailItem label="Weight">{d.weight}</DetailItem>
        </SimpleGrid>
        <Button mt="xl" variant="light" color="orange" leftSection={<TbKey size={16} />} onClick={() => setShowReset((v) => !v)}>
          Reset user password
        </Button>
        <Collapse expanded={showReset}>
          <form onSubmit={handleSubmit}>
            <Stack gap="sm" mt="md" maw={360}>
              <PasswordInput
                label="New password"
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
              />
              <Group>
                <Button type="submit" loading={saving}>
                  Save
                </Button>
                <Button variant="default" onClick={() => setShowReset(false)}>
                  Cancel
                </Button>
              </Group>
            </Stack>
          </form>
        </Collapse>
      </Paper>
    </>
  );
};

export default UserRead;
