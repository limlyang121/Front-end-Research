import { Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import { TbInbox } from 'react-icons/tb';

export function EmptyState({ message = 'No data to display', description }) {
  return (
    <Paper withBorder radius="md" p="xl">
      <Stack align="center" gap="xs">
        <ThemeIcon size={48} radius="xl" variant="light" color="gray">
          <TbInbox size={26} />
        </ThemeIcon>
        <Text fw={600}>{message}</Text>
        {description && (
          <Text size="sm" c="dimmed">
            {description}
          </Text>
        )}
      </Stack>
    </Paper>
  );
}
