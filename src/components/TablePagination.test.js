import { getTotalPages } from './TablePagination';

test('computes page count from total and page size', () => {
  expect(getTotalPages(0)).toBe(0);
  expect(getTotalPages(5)).toBe(1);
  expect(getTotalPages(6)).toBe(2);
  expect(getTotalPages(11, 5)).toBe(3);
  expect(getTotalPages(undefined)).toBe(0);
  expect(getTotalPages('12')).toBe(3);
});
