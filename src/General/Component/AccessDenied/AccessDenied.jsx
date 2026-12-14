import { Button, Center, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { TbLock } from 'react-icons/tb';

export default function AccessDenied() {
  return (
    <Center mih="60vh">
      <Stack align="center" gap="sm">
        <ThemeIcon size={64} radius="xl" variant="light" color="gray">
          <TbLock size={36} />
        </ThemeIcon>
        <Title order={2}>Access denied</Title>
        <Text c="dimmed">You don't have permission to view this page.</Text>
        <Button component={Link} to="/home" mt="sm">
          Go home
        </Button>
      </Stack>
    </Center>
  );
}
