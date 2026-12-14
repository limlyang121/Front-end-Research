import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Group, Paper, Stack, Textarea, TextInput } from '@mantine/core';
import { addRole, getRoleByName, updateRole } from './adminAxios';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { notifyError, notifySuccess } from '../components/feedback';

function ProfileEdit() {
  const [role, setRole] = React.useState({ role: '', desc: '' });
  const { name } = useParams();
  const isNew = name === 'new';
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    const fetchData = async () => {
      setRole(await getRoleByName(name));
      setLoading(false);
    };
    if (!isNew) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [name, isNew]);

  const handleChange = (event) => {
    const { name: field, value } = event.target;
    setRole((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = isNew ? await addRole(role) : await updateRole(role, role.role);
      notifySuccess(response);
      navigate('/admin/roles');
    } catch {
      setSaving(false);
      notifyError('Role name must be unique');
    }
  };

  if (loading) return <LoadingState variant="page" />;

  return (
    <>
      <PageHeader title={isNew ? 'Add Role' : 'Edit Role'} />
      <Paper withBorder radius="md" p="xl" maw={720}>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <TextInput
              label="Role"
              name="role"
              value={role.role}
              onChange={handleChange}
              disabled={!isNew}
              required
              description={isNew ? undefined : 'A role name cannot be changed'}
            />
            <Textarea label="Description" name="desc" value={role.desc || ''} onChange={handleChange} autosize minRows={4} />
            <Group justify="flex-end" mt="sm">
              <Button variant="default" component={Link} to="/admin/roles">
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Submit
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </>
  );
}

export default ProfileEdit;
