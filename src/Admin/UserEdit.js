import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Group, Paper, PasswordInput, Select, SimpleGrid, Stack, TextInput } from '@mantine/core';
import { updateUser, addUser, getUserByID, getAllRoles } from './adminAxios';
import { displayErrorMessage } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';

const initialFormState = {
  id: '',
  userName: '',
  role: { role: 'Admin', desc: '' },
  active: '',
  userdetails: { firstName: '', lastName: '', email: '', height: '', weight: '' },
};

const UserEdit = () => {
  const [user, setUser] = useState(initialFormState);
  const [roles, setRoles] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const isNew = id === 'new';

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!isNew) setUser(await getUserByID(id));
        const roleList = await getAllRoles();
        setRoles(roleList);
        // A new user defaults to the first role in the list, which is the one the dropdown shows.
        if (isNew && roleList.length > 0) {
          setUser((prev) =>
            roleList.some((r) => r.role === prev.role.role) ? prev : { ...prev, role: { ...prev.role, role: roleList[0].role } }
          );
        }
      } catch (error) {
        displayErrorMessage(error, navigate, null);
      } finally {
        setLoaded(true);
      }
    };
    setLoaded(false);
    fetchData();
  }, [id, isNew, navigate]);

  // Same logic as before: "field.subfield" names update nested objects.
  const updateField = (name, value) => {
    const [field, subfield] = name.split('.');
    if (subfield) {
      setUser((prev) => ({ ...prev, [field]: { ...prev[field], [subfield]: value } }));
    } else {
      setUser((prev) => ({ ...prev, [name]: value }));
    }
  };
  const handleChange = (event) => updateField(event.target.name, event.target.value);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (isNew) await addUser(user);
      else await updateUser(user);
      setUser(initialFormState);
      navigate('/admin/users');
    } catch (error) {
      setSaving(false);
      displayErrorMessage(error, navigate, null);
    }
  };

  if (!loaded) return <LoadingState variant="page" />;

  return (
    <>
      <PageHeader title={user.id ? 'Edit User' : 'Add User'} />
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
            />
            {isNew && (
              <PasswordInput
                label="Password"
                name="password"
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
                title="Minimal length is 6"
              />
            )}
            <Select
              label="Role"
              data={roles.map((role) => role.role)}
              value={user.role.role}
              onChange={(value) => updateField('role.role', value)}
              allowDeselect={false}
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput label="First name" name="userdetails.firstName" value={user.userdetails.firstName} onChange={handleChange} />
              <TextInput label="Last name" name="userdetails.lastName" value={user.userdetails.lastName} onChange={handleChange} />
            </SimpleGrid>
            <TextInput
              label="Email"
              name="userdetails.email"
              value={user.userdetails.email}
              onChange={handleChange}
              required
              pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
              title="Please enter valid Email"
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput
                label="Height"
                name="userdetails.height"
                value={user.userdetails.height}
                onChange={handleChange}
                pattern="[0-9]+"
                title="Please enter only numbers"
              />
              <TextInput
                label="Weight"
                name="userdetails.weight"
                value={user.userdetails.weight}
                onChange={handleChange}
                pattern="[0-9]+"
                title="Please enter only numbers"
              />
            </SimpleGrid>
            <Group justify="flex-end" mt="sm">
              <Button variant="default" component={Link} to="/admin/users">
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
};

export default UserEdit;
