import { Group, Pagination } from '@mantine/core';

export function getTotalPages(total, pageSize = 5) {
  const count = Number(total);
  if (!Number.isFinite(count) || count <= 0) return 0;
  return Math.ceil(count / pageSize);
}

export function TablePagination({ total, page, onChange, pageSize = 5 }) {
  const totalPages = getTotalPages(total, pageSize);
  if (totalPages <= 1) return null;
  return (
    <Group justify="center" mt="md">
      <Pagination total={totalPages} value={page} onChange={onChange} />
    </Group>
  );
}
