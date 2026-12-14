import { render } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { MemoryRouter } from 'react-router-dom';
import { theme } from './theme';

// Renders `ui` the way the app does: Mantine theme, modals, and a router at `route`.
export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(ui, {
    wrapper: ({ children }) => (
      <MantineProvider theme={theme} env="test">
        <ModalsProvider>
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </ModalsProvider>
      </MantineProvider>
    ),
  });
}

export * from '@testing-library/react';
