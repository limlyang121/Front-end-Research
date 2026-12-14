import { Badge } from '@mantine/core';

const STATUS_COLORS = {
  pending: 'yellow',
  accept: 'green',
  accepted: 'green',
  complete: 'green',
  completed: 'green',
  ready: 'blue',
  reject: 'red',
  rejected: 'red',
};

export function getStatusColor(status) {
  return STATUS_COLORS[String(status || '').toLowerCase()] || 'gray';
}

export function StatusBadge({ status }) {
  return (
    <Badge color={getStatusColor(status)} variant="light">
      {status || 'Unknown'}
    </Badge>
  );
}
