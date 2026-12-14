import { Button } from '@mantine/core';
import { renderWithProviders, screen } from './test-utils';

test('renders Mantine components under React 19 and the test providers', () => {
  renderWithProviders(<Button>Hello</Button>);
  expect(screen.getByRole('button', { name: 'Hello' })).toBeInTheDocument();
});
