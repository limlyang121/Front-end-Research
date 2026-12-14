import { Center, Loader, Paper, Skeleton, Stack } from '@mantine/core';

export function LoadingState({ variant = 'table', rows = 5 }) {
  if (variant === 'page') {
    return (
      <Center py="xl" aria-label="Loading">
        <Loader />
      </Center>
    );
  }
  return (
    <Paper withBorder radius="md" p="md" aria-busy="true" aria-label="Loading">
      <Stack gap="sm">
        <Skeleton height={20} width="40%" />
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} height={36} />
        ))}
      </Stack>
    </Paper>
  );
}
