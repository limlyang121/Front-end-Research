import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Alert,
  Anchor,
  BackgroundImage,
  Button,
  Center,
  Group,
  Paper,
  PasswordInput,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { TbAlertCircle, TbBooks } from 'react-icons/tb';
import { LoginUser, storeTokenData } from './Axios/Axios';
import LoginSessionCheck from './LoginSessionCheck';
import { getErrorMessage } from '../components/feedback';

function Login() {
  const [errorMessages, setErrorMessages] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessages('');
    setLoading(true);

    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());
    try {
      const tokenData = await LoginUser(data);
      storeTokenData(tokenData);
      navigate('/home');
    } catch (error) {
      setErrorMessages(getErrorMessage(error, 'Unable to sign in. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SimpleGrid cols={{ base: 1, md: 2 }} spacing={0} mih="100vh">
      <LoginSessionCheck />
      <BackgroundImage src="/img/loginimage.jpeg" visibleFrom="md" />
      <Center p="md">
        <Paper withBorder p="xl" radius="md" w="100%" maw={420}>
          <Group gap="xs" mb="lg">
            <ThemeIcon size="lg" radius="md">
              <TbBooks size={20} />
            </ThemeIcon>
            <Text fw={700}>Research Conference</Text>
          </Group>
          <Title order={2}>Welcome back!</Title>
          <Text c="dimmed" mb="lg">
            Sign in to continue
          </Text>
          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextInput label="Username" name="username" required autoComplete="username" />
              <PasswordInput label="Password" name="password" required autoComplete="current-password" />
              {errorMessages && (
                <Alert color="red" variant="light" icon={<TbAlertCircle />}>
                  {errorMessages}
                </Alert>
              )}
              <Button type="submit" fullWidth loading={loading}>
                Sign in
              </Button>
            </Stack>
          </form>
          <Stack gap={2} mt="lg">
            <Anchor component={Link} to="/" size="sm">
              ← Back to the home page
            </Anchor>
            <Text size="xs" c="dimmed">
              Demo accounts are listed there
            </Text>
          </Stack>
        </Paper>
      </Center>
    </SimpleGrid>
  );
}

export default Login;
