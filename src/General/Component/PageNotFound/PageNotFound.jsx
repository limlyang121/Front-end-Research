import { Button, Center, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { TbMoodSad } from 'react-icons/tb';

export default function PageNotFound() {
  return (
    <Center mih="60vh">
      <Stack align="center" gap="sm">
        <ThemeIcon size={64} radius="xl" variant="light" color="gray">
          <TbMoodSad size={36} />
        </ThemeIcon>
        <Title order={2}>Page not found</Title>
        <Text c="dimmed">The page you are looking for doesn't exist.</Text>
        <Button component={Link} to="/home" mt="sm">
          Go home
        </Button>
      </Stack>
    </Center>
  );
}
