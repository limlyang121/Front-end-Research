import { Route, Routes } from 'react-router-dom';
import { renderWithProviders, screen } from '../test-utils';
import { AppLayout } from './AppLayout';

function renderShell(role) {
  sessionStorage.setItem('myRole', role);
  sessionStorage.setItem('username', 'tester');
  return renderWithProviders(
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/home" element={<p>Home content</p>} />
      </Route>
    </Routes>,
    { route: '/home' }
  );
}

afterEach(() => sessionStorage.clear());

test('a reviewer sees only reviewer links, plus Home', () => {
  renderShell('REVIEWER');
  expect(screen.getByRole('link', { name: /Bid Paper/ })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Home/ })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /User Accounts/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /My Papers/ })).not.toBeInTheDocument();
});

test('renders the routed page inside the shell', () => {
  renderShell('ADMIN');
  expect(screen.getByText('Home content')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /User Accounts/ })).toBeInTheDocument();
});
