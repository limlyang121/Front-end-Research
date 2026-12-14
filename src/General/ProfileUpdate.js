import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Group, Paper, SimpleGrid, Stack, TextInput } from '@mantine/core';
import { getMyProfile, updateMyProfile } from './Axios/AxiosGeneral';
import { displayErrorMessage } from './GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { notifySuccess } from '../components/feedback';

const initialFormState = {
  id: '',
  userName: '',
  role: { role: 'Admin', desc: '' },
  active: '',
  userdetails: { firstName: '', lastName: '', email: '', height: '', weight: '' },
};

function ProfileUpdate() {
  const [user, setUser] = React.useState(initialFormState);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    const fetchMyData = async () => {
      try {
        setUser(await getMyProfile());
      } catch (error) {
        displayErrorMessage(error, navigate, -1);
      } finally {
        setLoading(false);
      }
    };
    fetchMyData();
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const [field, subfield] = name.split('.');
    if (subfield) {
      setUser((prev) => ({ ...prev, [field]: { ...prev[field], [subfield]: value } }));
    } else {
      setUser((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const report = await updateMyProfile(user);
      notifySuccess(report);
      navigate('/home');
    } catch (error) {
      displayErrorMessage(error, navigate, null);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState variant="page" />;
  const details = user.userdetails;

  return (
    <>
      <PageHeader title="My Profile" description="Update your account details." />
      <Paper withBorder radius="md" p="xl" maw={720}>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <TextInput
              label="Username"
              name="userName"
              value={user.userName}
              onChange={handleChange}
              autoComplete="username"
              required
              minLength={5}
              description="At least 5 characters"
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput label="First name" name="userdetails.firstName" value={details.firstName || ''} onChange={handleChange} autoComplete="given-name" />
              <TextInput label="Last name" name="userdetails.lastName" value={details.lastName || ''} onChange={handleChange} autoComplete="family-name" />
            </SimpleGrid>
            <TextInput
              label="Email"
              name="userdetails.email"
              value={details.email || ''}
              onChange={handleChange}
              autoComplete="email"
              pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
              title="Please enter valid Email"
              required
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput
                label="Height"
                name="userdetails.height"
                value={details.height ?? ''}
                onChange={handleChange}
                pattern="[0-9]+"
                title="Please enter only numbers"
                inputMode="numeric"
              />
              <TextInput
                label="Weight"
                name="userdetails.weight"
                value={details.weight ?? ''}
                onChange={handleChange}
                pattern="[0-9]+"
                title="Please enter only numbers"
                inputMode="numeric"
              />
            </SimpleGrid>
            <Group justify="flex-end" mt="sm">
              <Button variant="default" component={Link} to="/home">
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Save
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </>
  );
}

export default ProfileUpdate;
