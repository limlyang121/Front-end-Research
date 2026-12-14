import { MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { render, screen } from '@testing-library/react';
import App from './App';
import { theme } from './theme';

test('the landing page renders the demo accounts and a way into the app', () => {
  render(
    <MantineProvider theme={theme} env="test">
      <ModalsProvider>
        <App />
      </ModalsProvider>
    </MantineProvider>
  );
  expect(screen.getByRole('heading', { name: /Research Conference/i, level: 1 })).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /Try the demo/i }).length).toBeGreaterThan(0);
  expect(screen.getByText('reviewer')).toBeInTheDocument();
});
