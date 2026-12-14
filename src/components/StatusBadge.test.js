import { getStatusColor } from './StatusBadge';

test('maps statuses to consistent colours', () => {
  expect(getStatusColor('Pending')).toBe('yellow');
  expect(getStatusColor('Accept')).toBe('green');
  expect(getStatusColor('Complete')).toBe('green');
  expect(getStatusColor('Ready')).toBe('blue');
  expect(getStatusColor('Reject')).toBe('red');
  expect(getStatusColor('Something else')).toBe('gray');
  expect(getStatusColor(undefined)).toBe('gray');
});
