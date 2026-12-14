import { Stack, Text } from '@mantine/core';

// A small "LABEL / value" pair for detail cards.
export const DetailItem = ({ label, children }) => (
  <Stack gap={2}>
    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
      {label}
    </Text>
    <Text component="div">{children || '—'}</Text>
  </Stack>
);
