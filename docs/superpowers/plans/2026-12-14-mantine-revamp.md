# Mantine UI Revamp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild every page of the front end with Mantine 9 on React 19, without changing what any page does.

**Architecture:**
- Mantine providers wrap the app in `src/index.js`, and one theme lives in `src/theme.js`.
- The logged-in pages render inside one `AppLayout` (Mantine `AppShell`), which is a parent layout route in `App.js`.
- Pages are built from a small set of shared components in `src/components/`. Every alert and confirm goes through `src/components/feedback.jsx`.

**Tech Stack:**
- React 19.2
- Create React App (`react-scripts` 5, Jest 27)
- Mantine 9.9 (`core`, `hooks`, `modals`, `notifications`, `dropzone`)
- `react-icons` 5 (Tabler set `react-icons/tb`)
- react-router-dom 6.8, axios, date-fns

**Spec:** `docs/superpowers/specs/2026-12-14-mantine-revamp-design.md`

## Global Constraints

- Same routes, same API calls, same flows. Only the look changes, plus the bug fixes listed in the spec.
- No backend changes. Never commit a change to `src/AxiosUrl.js`.
- No form library. Keep each page's existing controlled-state handling (`name="a.b"` plus `handleChange`).
- Icons come only from `react-icons/tb`.
- Page size for paginated lists stays at 5.
- `npm run build` must pass at the end of every task.
- Every `alert()`, `window.confirm()` and `Swal` call is replaced through `src/components/feedback.jsx`.
- Mantine 9 gotchas:
  - `Text` and `Anchor` take `c=`, not `color=`.
  - `Collapse` takes `expanded`, not `in`.
  - `Grid` takes `gap`, not `gutter`.
- All work is on branch `mantine-revamp`, with one commit per task.

## Commands

- Tests: `CI=true npx react-scripts test --watchAll=false` (Git Bash)
- Build: `npm run build`
- Dev server: `npm run dev` (port 3000)

## File structure

**New:**
- `src/theme.js`: the Mantine theme.
- `src/test-utils.jsx`: `renderWithProviders(ui, { route })`, which wraps tests in Mantine, modals and `MemoryRouter`, and re-exports the Testing Library helpers.
- `src/components/navLinks.js`: per-role sidebar data, `getRoleSections`, `getNavLinks`, `getActiveLink`, `getRoleLabel`.
- `src/components/feedback.jsx`: `confirmAction`, `notifySuccess`, `notifyError`, `getErrorMessage`.
- `src/components/AppLayout.jsx`: the shell (header, sidebar, `<Outlet/>`).
- `src/components/ColorSchemeToggle.jsx`
- `src/components/PageHeader.jsx`
- `src/components/LoadingState.jsx`
- `src/components/EmptyState.jsx`
- `src/components/TablePagination.jsx`: `TablePagination` and `getTotalPages`.
- `src/components/StatusBadge.jsx`: `StatusBadge` and `getStatusColor`.
- Tests: `src/test-utils.test.jsx` and `src/components/*.test.jsx`.

**Modified:**
- `package.json`, `package-lock.json`
- `public/index.html`
- `src/index.js`, `src/App.js`, `src/setupTests.js`
- `src/General/GeneralFunction.js`
- `src/Route/RoleCheckingFunction.jsx`
- Every page under `src/Admin`, `src/Author`, `src/Reviewer`, `src/ConferenceChair`, `src/General`, `src/LandingPageComponent`, plus `Home.js`, `ErrorBoundary.js`, `index.css`, `App.css`.

**Deleted:**
- **Task 1 (dead code):**
  - `src/LandingPage.js`, `src/LandingPage.css`
  - `src/LandingPageComponent/DotBox.jsx`, `src/LandingPageComponent/DotBox.css`
  - `src/LandingPageComponent/BoxContent.jsx`
  - `src/LandingPageComponent/Slider/` (all files)
  - `src/ConferenceChair/ConferencePaperReview.js`
  - `src/Security/` (both files)
  - `src/Author/Test/` (both files)
  - `src/App.test.js`
- **Task 2:** `src/Navbar/` (all four files).
- **Tasks 7 and 8:** the other CSS files that become unused, `src/General/GeneralDisplay.*`, and the landing side-box components.

## Page patterns (used by Tasks 3–7)

Each page migration follows one of these three patterns. The code below is the full target for `UserList`, `UserEdit` and `UserRead` in Task 3. Other pages use the same structure with their own state, columns and API calls, as listed in their task.

### Pattern L: list page (target code for `src/Admin/UserList.js`)

```jsx
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Group, Paper, SegmentedControl, Table, Text } from '@mantine/core';
import { TbEdit, TbEye, TbPlus, TbUserCheck, TbUserX } from 'react-icons/tb';
import { deactivationAccount, getAllNonActiveUsers, getAllUsers, activateAccountAPI, getTotalUsers } from './adminAxios';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { TablePagination } from '../components/TablePagination';
import { confirmAction, notifySuccess } from '../components/feedback';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('active');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalUser, setTotalUser] = useState(0);
  const myID = parseInt(sessionStorage.getItem('id'));

  const getActive = useCallback(() => (status === 'active' ? 1 : 0), [status]);

  const changeList = (stat) => {
    setStatus(stat);
    setCurrentPage(1);
  };

  useEffect(() => {
    const fetchTotalUser = async () => setTotalUser(await getTotalUsers(getActive()));
    fetchTotalUser();
  }, [status, getActive]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const response = status === 'active' ? await getAllUsers(currentPage) : await getAllNonActiveUsers(currentPage);
      setUsers(response);
      setLoading(false);
    };
    fetchData();
  }, [status, currentPage]);

  const removeFromList = (id) => setUsers((prev) => prev.filter((user) => user.id !== id));

  const deactivateAccount = (user) =>
    confirmAction({
      title: 'Deactivate account?',
      message: `${user.userName} will no longer be able to log in.`,
      confirmLabel: 'Deactivate',
      color: 'red',
      onConfirm: async () => {
        notifySuccess(await deactivationAccount(user.id));
        removeFromList(user.id);
      },
    });

  const activateAccount = (user) =>
    confirmAction({
      title: 'Activate account?',
      message: `${user.userName} will be able to log in again.`,
      confirmLabel: 'Activate',
      color: 'green',
      onConfirm: async () => {
        notifySuccess(await activateAccountAPI(user.id));
        removeFromList(user.id);
      },
    });

  const visibleUsers = users.filter((user) => user.id !== myID); // bug fix: no empty row for yourself

  const rows = visibleUsers.map((user) => (
    <Table.Tr key={user.id}>
      <Table.Td>{user.userdetails.firstName}</Table.Td>
      <Table.Td>{user.userdetails.lastName}</Table.Td>
      <Table.Td><Text size="sm" ff="monospace">{user.userName}</Text></Table.Td>
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          {status === 'active' ? (
            <>
              <Button size="xs" variant="light" leftSection={<TbEye size={14} />} component={Link} to={`/admin/users/read/${user.id}`}>Read</Button>
              <Button size="xs" variant="light" leftSection={<TbEdit size={14} />} component={Link} to={`/admin/users/form/${user.id}`}>Edit</Button>
              <Button size="xs" variant="light" color="red" leftSection={<TbUserX size={14} />} onClick={() => deactivateAccount(user)}>Deactivate</Button>
            </>
          ) : (
            <Button size="xs" variant="light" color="green" leftSection={<TbUserCheck size={14} />} onClick={() => activateAccount(user)}>Activate</Button>
          )}
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <PageHeader
        title="User Accounts"
        description="Create, edit and deactivate the people who use the system."
        actions={<Button leftSection={<TbPlus size={16} />} component={Link} to="/admin/users/form/new">Add user</Button>}
      />
      <SegmentedControl
        mb="md"
        value={status}
        onChange={changeList}
        data={[{ label: 'Active', value: 'active' }, { label: 'Deactivated', value: 'nonactive' }]}
      />
      {loading ? (
        <LoadingState />
      ) : visibleUsers.length === 0 ? (
        <EmptyState message="No users to display" />
      ) : (
        <>
          <Paper withBorder radius="md">
            <Table.ScrollContainer minWidth={640}>
              <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>First name</Table.Th>
                    <Table.Th>Last name</Table.Th>
                    <Table.Th>Username</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>{rows}</Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Paper>
          <TablePagination total={totalUser} page={currentPage} onChange={setCurrentPage} />
        </>
      )}
    </>
  );
};

export default UserList;
```

The rules every list page follows:
- The `<PageHeader>` holds the title and the primary action.
- `<SegmentedControl>` drives the same `status` state values the page used before.
- `<LoadingState/>`, then `<EmptyState/>`, then the table.
- The table is `<Paper withBorder radius="md">` › `<Table.ScrollContainer minWidth=…>` › `<Table striped highlightOnHover verticalSpacing="sm">`.
- Row actions are `size="xs" variant="light"` buttons with a Tabler icon. Destructive ones use `color="red"` and go through `confirmAction`.
- State updates after an action use the functional form `setX(prev => …)`.

### Pattern F: form page (target code for `src/Admin/UserEdit.js`)

```jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Group, Paper, PasswordInput, Select, SimpleGrid, Stack, TextInput } from '@mantine/core';
import { updateUser, addUser, getUserByID, getAllRoles } from './adminAxios';
import { displayErrorMessage } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';

const initialFormState = {
  id: '',
  userName: '',
  role: { role: 'Admin', desc: '' },
  active: '',
  userdetails: { firstName: '', lastName: '', email: '', height: '', weight: '' },
};

const UserEdit = () => {
  const [user, setUser] = useState(initialFormState);
  const [roles, setRoles] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const isNew = id === 'new';

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!isNew) setUser(await getUserByID(id));
        setRoles(await getAllRoles());
      } catch (error) {
        displayErrorMessage(error, navigate, null);
      } finally {
        setLoaded(true);
      }
    };
    setLoaded(false);
    fetchData();
  }, [id, isNew, navigate]);

  // Same logic as before: "field.subfield" names update nested objects.
  const updateField = (name, value) => {
    const [field, subfield] = name.split('.');
    if (subfield) {
      setUser((prev) => ({ ...prev, [field]: { ...prev[field], [subfield]: value } }));
    } else {
      setUser((prev) => ({ ...prev, [name]: value }));
    }
  };
  const handleChange = (event) => updateField(event.target.name, event.target.value);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (isNew) await addUser(user);
      else await updateUser(user);
      setUser(initialFormState);
      navigate('/admin/users');
    } catch (error) {
      setSaving(false);
      displayErrorMessage(error, navigate, null);
    }
  };

  if (!loaded) return <LoadingState variant="page" />;

  return (
    <>
      <PageHeader title={user.id ? 'Edit User' : 'Add User'} />
      <Paper withBorder radius="md" p="xl" maw={720}>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <TextInput label="Username" name="userName" value={user.userName} onChange={handleChange} autoComplete="username" required minLength={5} />
            {isNew && (
              <PasswordInput label="Password" name="password" onChange={handleChange} autoComplete="new-password" minLength={6} title="Minimal length is 6" />
            )}
            <Select
              label="Role"
              data={roles.map((role) => role.role)}
              value={user.role.role}
              onChange={(value) => updateField('role.role', value)}
              allowDeselect={false}
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput label="First name" name="userdetails.firstName" value={user.userdetails.firstName} onChange={handleChange} />
              <TextInput label="Last name" name="userdetails.lastName" value={user.userdetails.lastName} onChange={handleChange} />
            </SimpleGrid>
            <TextInput
              label="Email" name="userdetails.email" value={user.userdetails.email} onChange={handleChange} required
              pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}" title="Please enter valid Email"
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput label="Height" name="userdetails.height" value={user.userdetails.height} onChange={handleChange} pattern="[0-9]+" title="Please enter only numbers" />
              <TextInput label="Weight" name="userdetails.weight" value={user.userdetails.weight} onChange={handleChange} pattern="[0-9]+" title="Please enter only numbers" />
            </SimpleGrid>
            <Group justify="flex-end" mt="sm">
              <Button variant="default" component={Link} to="/admin/users">Cancel</Button>
              <Button type="submit" loading={saving}>Save</Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </>
  );
};

export default UserEdit;
```

The rules every form page follows:
- A `<form onSubmit>` inside `<Paper withBorder radius="md" p="xl" maw={720}>`.
- Fields go in a `<Stack gap="md">`, with short pairs in `<SimpleGrid cols={{ base: 1, sm: 2 }}>`.
- `Select` and `Rating` call `updateField(name, value)` directly. Text inputs keep `handleChange`.
- The submit button uses `loading={saving}`. Cancel uses `variant="default"`.

### Pattern D: detail page (target code for `src/Admin/UserRead.js`)

```jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Collapse, Group, Paper, PasswordInput, SimpleGrid, Stack, Text } from '@mantine/core';
import { TbKey } from 'react-icons/tb';
import { getUserByID, resetPasswordAPI } from './adminAxios';
import { displayErrorMessage } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { notifySuccess } from '../components/feedback';

export const DetailItem = ({ label, children }) => (
  <Stack gap={2}>
    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>{label}</Text>
    <Text>{children || '—'}</Text>
  </Stack>
);

const UserRead = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showReset, setShowReset] = useState(false);
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setUser(await getUserByID(id));
      } catch (error) {
        displayErrorMessage(error, navigate, null);
        navigate('/admin/users');
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      notifySuccess(await resetPasswordAPI({ userID: id, password }));
    } catch (error) {
      displayErrorMessage(error, navigate, null);
    } finally {
      navigate('/admin/users');
    }
  };

  if (!user) return <LoadingState variant="page" />;
  const d = user.userdetails;

  return (
    <>
      <PageHeader title={`${d.firstName} ${d.lastName}`} description={`@${user.userName}`} />
      <Paper withBorder radius="md" p="xl" maw={720}>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
          <DetailItem label="Full name">{`${d.firstName} ${d.lastName}`}</DetailItem>
          <DetailItem label="Role">{user.role.role}</DetailItem>
          <DetailItem label="Email">{d.email}</DetailItem>
          <DetailItem label="Height">{d.height}</DetailItem>
          <DetailItem label="Weight">{d.weight}</DetailItem>
        </SimpleGrid>
        <Button mt="xl" variant="light" color="orange" leftSection={<TbKey size={16} />} onClick={() => setShowReset((v) => !v)}>
          Reset user password
        </Button>
        <Collapse expanded={showReset}>
          <form onSubmit={handleSubmit}>
            <Stack gap="sm" mt="md" maw={360}>
              <PasswordInput label="New password" value={password} onChange={(e) => setPassword(e.currentTarget.value)} required minLength={6} placeholder="Minimum 6 characters" />
              <Group>
                <Button type="submit" loading={saving}>Save</Button>
                <Button variant="default" onClick={() => setShowReset(false)}>Cancel</Button>
              </Group>
            </Stack>
          </form>
        </Collapse>
      </Paper>
    </>
  );
};

export default UserRead;
```

`DetailItem` is exported from `UserRead.js` only for that page. When a second page needs it (Task 4, `PaperRead`), move it to `src/components/DetailItem.jsx` and import it from there in both pages.

---

### Task 1: Packages, providers and build proof

**Files:**
- Modify: `package.json`, `package-lock.json`, `public/index.html`, `src/index.js`, `src/setupTests.js`.
- Modify: the 21 files that import `CircularProgress` from `@material-ui/core`. Find them with `grep -rl "@material-ui/core" src`.
- Create: `src/theme.js`, `src/test-utils.jsx`.
- Test: `src/test-utils.test.jsx`.
- Delete: the Task 1 dead-code list above.

**Interfaces:**
- Produces: `theme` (a named export of `src/theme.js`).
- Produces: `renderWithProviders(ui, { route = '/' } = {})` and re-exports of `@testing-library/react` from `src/test-utils.jsx`.

- [ ] **Step 1: Delete the dead files and their route**

  Run: `git rm -q src/LandingPage.js src/LandingPage.css src/LandingPageComponent/DotBox.jsx src/LandingPageComponent/DotBox.css src/LandingPageComponent/BoxContent.jsx src/ConferenceChair/ConferencePaperReview.js src/App.test.js && git rm -rq src/LandingPageComponent/Slider src/Security src/Author/Test`

  In `src/Route/AuthorRoute.jsx`, delete the `GoogleDriveUpload` import line and the `<Route path='test' … />` line.

- [ ] **Step 2: Update `package.json`**

  In `dependencies`:
  - **Remove:** `@material-ui/core`, `react-slick`, `slick-carousel`, `react-swipeable`, `react-drag-drop-files`.
  - **Set:**
    - `"react": "^19.2.0"`, `"react-dom": "^19.2.0"`
    - `"react-icons": "^5.7.0"`, `"react-modal": "^3.16.3"`
    - `"@testing-library/react": "^16.3.0"`, `"@testing-library/dom": "^10.4.0"`
    - `"@mantine/core": "^9.9.1"`, `"@mantine/hooks": "^9.9.1"`
    - `"@mantine/modals": "^9.9.1"`, `"@mantine/notifications": "^9.9.1"`, `"@mantine/dropzone": "^9.9.1"`

- [ ] **Step 3: Install with no flags**

  Run: `npm install`

  Expected: completes without ERESOLVE. This fixes the user's original problem.

- [ ] **Step 4: Swap the Material-UI spinners**

  In each file from `grep -rl "@material-ui/core" src`:
  - Replace the import line with `import { Loader } from '@mantine/core';`.
  - Replace `<CircularProgress color="primary" />` and `<CircularProgress />` with `<Loader />`.

  In `src/General/ProfileUpdate.js`, the import is `{ CircularProgress, FormGroup }`. Change it to `import { Loader } from '@mantine/core';` and add `FormGroup` to that file's existing `reactstrap` import.

  Verify: `grep -rn "material-ui\|CircularProgress" src` prints nothing.

- [ ] **Step 5: Write `src/theme.js`**

```js
import { Card, createTheme } from '@mantine/core';

const fontFamily = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: { light: 6, dark: 5 },
  colors: {
    // Built around the app's original blue #006DCC (index 6).
    brand: ['#e6f2ff', '#cce4ff', '#99c9ff', '#66adff', '#3392ff', '#0a7cf5', '#006dcc', '#0059a8', '#004585', '#003163'],
  },
  fontFamily,
  headings: { fontFamily, fontWeight: '700' },
  defaultRadius: 'md',
  components: {
    Card: Card.extend({ defaultProps: { withBorder: true, shadow: 'sm', radius: 'md', padding: 'lg' } }),
  },
});
```

- [ ] **Step 6: Wire up the providers in `src/index.js`**

```js
import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css'; // removed in Task 8
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/dropzone/styles.css';
import './index.css';
import { MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import App from './App';
import { theme } from './theme';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <MantineProvider theme={theme} defaultColorScheme="auto">
    <Notifications position="top-right" />
    <ModalsProvider labels={{ confirm: 'Confirm', cancel: 'Cancel' }}>
      <App />
    </ModalsProvider>
  </MantineProvider>
);

reportWebVitals();
```

- [ ] **Step 7: `public/index.html`: font, colour-scheme script, title**

  In `<head>`:
  - Replace `<title>React App</title>` with `<title>Research Conference</title>`.
  - Replace the description meta content with `Research Conference paper submission, bidding and review system`.
  - Add, before `</head>`:

```html
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <script data-mantine-script>
      try {
        var _colorScheme = window.localStorage.getItem("mantine-color-scheme-value");
        var colorScheme = _colorScheme === "light" || _colorScheme === "dark" || _colorScheme === "auto" ? _colorScheme : "auto";
        var computedColorScheme = colorScheme !== "auto" ? colorScheme : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        document.documentElement.setAttribute("data-mantine-color-scheme", computedColorScheme);
      } catch (e) {}
    </script>
```

- [ ] **Step 8: Test setup: Mantine's jsdom mocks in `src/setupTests.js`**

```js
import '@testing-library/jest-dom';

const { getComputedStyle } = window;
window.getComputedStyle = (elt) => getComputedStyle(elt);
window.HTMLElement.prototype.scrollIntoView = () => {};

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.ResizeObserver = ResizeObserver;

if (!document.fonts) {
  Object.defineProperty(document, 'fonts', {
    value: { addEventListener: jest.fn(), removeEventListener: jest.fn() },
  });
}
```

- [ ] **Step 9: Write `src/test-utils.jsx`**

```jsx
import { render } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { MemoryRouter } from 'react-router-dom';
import { theme } from './theme';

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
```

- [ ] **Step 10: Write the smoke test `src/test-utils.test.jsx`**

```jsx
import { Button } from '@mantine/core';
import { renderWithProviders, screen } from './test-utils';

test('renders Mantine components under React 19 and the test providers', () => {
  renderWithProviders(<Button>Hello</Button>);
  expect(screen.getByRole('button', { name: 'Hello' })).toBeInTheDocument();
});
```

- [ ] **Step 11: Run the tests**

  Run: `CI=true npx react-scripts test --watchAll=false`

  Expected: 1 test passes. If Jest can't resolve Mantine's `.cjs` entry, add `"jest": { "moduleFileExtensions": ["web.js","js","web.ts","ts","web.tsx","tsx","json","web.jsx","jsx","node","cjs"] }` to `package.json` and re-run.

- [ ] **Step 12: Build**

  Run: `npm run build`

  Expected: `Compiled successfully` or `Compiled with warnings`. Warnings about pre-existing unused variables are acceptable; an error is not.

  **If it fails inside Mantine's CSS or JS: STOP.** Report to the user (the spec's fallback is Vite) and don't work around it silently.

- [ ] **Step 13: Commit**

  Run: `git add -A && git commit -m "Upgrade to React 19 and add Mantine 9 providers; drop Material-UI and dead code"`

### Task 2: App shell, routing layout and shared components

**Files:**
- Create in `src/components/`:
  - `navLinks.js`, `feedback.jsx`
  - `AppLayout.jsx`, `ColorSchemeToggle.jsx`
  - `PageHeader.jsx`, `LoadingState.jsx`, `EmptyState.jsx`
  - `TablePagination.jsx`, `StatusBadge.jsx`
- Test: `src/components/navLinks.test.js`, `src/components/feedback.test.jsx`, `src/components/AppLayout.test.jsx`, `src/components/TablePagination.test.js`, `src/components/StatusBadge.test.js`.
- Modify: `src/App.js`, `src/General/GeneralFunction.js`, `src/Route/RoleCheckingFunction.jsx`.
- Delete: `src/Navbar/AppNavbar.js`, `src/Navbar/AppNavbar.css`, `src/Navbar/Footer.jsx`, `src/Navbar/Footer.css`.

**Interfaces:**
- Consumes: `renderWithProviders` (Task 1).
- Produces, used by Tasks 3–7:
  - `getRoleSections(role) → [{ key, label, links: [{ label, to, icon }] }]`
  - `getNavLinks(role) → [{ label, to, icon }]`
  - `getActiveLink(pathname, links) → to | null`
  - `getRoleLabel(role) → string`
  - `HOME_LINK`
  - `confirmAction({ title, message, confirmLabel = 'Confirm', color = 'brand', onConfirm }) → modalId`
  - `notifySuccess(message, title?)`, `notifyError(message, title?)`, `getErrorMessage(error, fallback?)`
  - `<PageHeader title description? actions? />`
  - `<LoadingState variant?='table'|'page' rows?=5 />`
  - `<EmptyState message? description? />`
  - `<TablePagination total page onChange pageSize?=5 />` and `getTotalPages(total, pageSize = 5)`
  - `<StatusBadge status />` and `getStatusColor(status)`
  - `<AppLayout />`, `<ColorSchemeToggle />`

- [ ] **Step 1: Write the failing pure-function tests**

`src/components/navLinks.test.js`:

```js
import { getActiveLink, getNavLinks, getRoleLabel, getRoleSections, HOME_LINK } from './navLinks';

test('each role gets only its own links', () => {
  expect(getNavLinks('ADMIN').map((l) => l.label)).toEqual(['User Accounts', 'User Profiles']);
  expect(getNavLinks('AUTHOR').map((l) => l.label)).toEqual(['My Papers', 'Publication']);
  expect(getNavLinks('REVIEWER').map((l) => l.label)).toEqual(['Review Papers', 'Bid Status', 'Bid Paper']);
  expect(getNavLinks('CONFERENCE').map((l) => l.label)).toEqual(['Reviewer Bid', 'Publication']);
});

test('role matching is case-insensitive and unknown roles get no links', () => {
  expect(getRoleSections('reviewer').map((s) => s.key)).toEqual(['REVIEWER']);
  expect(getNavLinks('')).toEqual([]);
  expect(getNavLinks(null)).toEqual([]);
});

test('the longest matching link wins', () => {
  const links = [HOME_LINK, ...getNavLinks('AUTHOR')];
  expect(getActiveLink('/author/papers/publish', links)).toBe('/author/papers/publish');
  expect(getActiveLink('/author/papers/read/7', links)).toBe('/author/papers');
  expect(getActiveLink('/home', links)).toBe('/home');
  expect(getActiveLink('/profile', links)).toBeNull();
});

test('role labels', () => {
  expect(getRoleLabel('CONFERENCE')).toBe('Conference Chair');
  expect(getRoleLabel('')).toBe('');
});
```

`src/components/TablePagination.test.js`:

```js
import { getTotalPages } from './TablePagination';

test('computes page count from total and page size', () => {
  expect(getTotalPages(0)).toBe(0);
  expect(getTotalPages(5)).toBe(1);
  expect(getTotalPages(6)).toBe(2);
  expect(getTotalPages(11, 5)).toBe(3);
  expect(getTotalPages(undefined)).toBe(0);
  expect(getTotalPages('12')).toBe(3);
});
```

`src/components/StatusBadge.test.js`:

```js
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
```

- [ ] **Step 2: Run them and see them fail**

  Run: `CI=true npx react-scripts test --watchAll=false src/components`

  Expected: FAIL, "Cannot find module './navLinks'" (and the same for the others).

- [ ] **Step 3: Implement `navLinks.js`, `TablePagination.jsx`, `StatusBadge.jsx`**

`src/components/navLinks.js`:

```js
import { TbClipboardCheck, TbFileText, TbGavel, TbHome, TbListCheck, TbSend, TbUsers, TbUserShield, TbWorld } from 'react-icons/tb';

export const HOME_LINK = { label: 'Home', to: '/home', icon: TbHome };

// Order matters: it is the sidebar order. Keys are matched with `includes`, like the old navbar.
const ROLE_SECTIONS = [
  { key: 'ADMIN', label: 'Admin', links: [
    { label: 'User Accounts', to: '/admin/users', icon: TbUsers },
    { label: 'User Profiles', to: '/admin/roles', icon: TbUserShield },
  ] },
  { key: 'AUTHOR', label: 'Author', links: [
    { label: 'My Papers', to: '/author/papers', icon: TbFileText },
    { label: 'Publication', to: '/author/papers/publish', icon: TbWorld },
  ] },
  { key: 'REVIEWER', label: 'Reviewer', links: [
    { label: 'Review Papers', to: '/reviewer/reviews', icon: TbClipboardCheck },
    { label: 'Bid Status', to: '/reviewer/mybids', icon: TbListCheck },
    { label: 'Bid Paper', to: '/reviewer/bid', icon: TbGavel },
  ] },
  { key: 'CONFERENCE', label: 'Conference Chair', links: [
    { label: 'Reviewer Bid', to: '/conference/bids', icon: TbGavel },
    { label: 'Publication', to: '/conference/papers/ready', icon: TbSend },
  ] },
];

export function getRoleSections(role) {
  const normalized = String(role || '').toUpperCase();
  if (!normalized) return [];
  return ROLE_SECTIONS.filter((section) => normalized.includes(section.key));
}

export function getNavLinks(role) {
  return getRoleSections(role).flatMap((section) => section.links);
}

export function getRoleLabel(role) {
  return getRoleSections(role).map((section) => section.label).join(', ');
}

export function getActiveLink(pathname, links) {
  const matches = links
    .map((link) => link.to)
    .filter((to) => pathname === to || pathname.startsWith(`${to}/`));
  if (matches.length === 0) return null;
  return matches.reduce((longest, to) => (to.length > longest.length ? to : longest));
}
```

`src/components/TablePagination.jsx`:

```jsx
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
```

`src/components/StatusBadge.jsx`:

```jsx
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
```

- [ ] **Step 4: Run them and see them pass**

  Run: `CI=true npx react-scripts test --watchAll=false src/components`

  Expected: PASS (4 + 1 + 1 tests).

- [ ] **Step 5: Write the failing `feedback` and `AppLayout` tests**

`src/components/feedback.test.jsx`:

```jsx
import { act } from 'react';
import { fireEvent, renderWithProviders, screen, waitFor } from '../test-utils';
import { confirmAction, getErrorMessage } from './feedback';

test('onConfirm runs only after the user confirms', async () => {
  const onConfirm = jest.fn().mockResolvedValue(undefined);
  renderWithProviders(<div />);
  act(() => {
    confirmAction({ title: 'Delete paper?', message: 'This cannot be undone.', confirmLabel: 'Delete', onConfirm });
  });
  expect(await screen.findByText('This cannot be undone.')).toBeInTheDocument();
  expect(onConfirm).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
});

test('onConfirm never runs when the user cancels', async () => {
  const onConfirm = jest.fn();
  renderWithProviders(<div />);
  act(() => {
    confirmAction({ title: 'Delete paper?', message: 'Sure?', confirmLabel: 'Delete', onConfirm });
  });
  fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(screen.queryByText('Sure?')).not.toBeInTheDocument());
  expect(onConfirm).not.toHaveBeenCalled();
});

test('getErrorMessage prefers the API message', () => {
  expect(getErrorMessage({ response: { data: { message: 'Title taken' } } })).toBe('Title taken');
  expect(getErrorMessage({ response: { data: 'Plain text' } })).toBe('Plain text');
  expect(getErrorMessage(new Error('Network Error'))).toBe('Network Error');
  expect(getErrorMessage(undefined)).toBe('Something went wrong. Please try again.');
});
```

`src/components/AppLayout.test.jsx`:

```jsx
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
```

- [ ] **Step 6: Run them and see them fail**

  Run: `CI=true npx react-scripts test --watchAll=false src/components`

  Expected: FAIL, "Cannot find module './feedback'" and "./AppLayout".

- [ ] **Step 7: Implement `feedback.jsx`**

```jsx
import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';

const FALLBACK = 'Something went wrong. Please try again.';

export function getErrorMessage(error, fallback = FALLBACK) {
  const data = error?.response?.data;
  if (data?.message) return data.message;
  if (typeof data === 'string' && data) return data;
  return error?.message || fallback;
}

export function notifySuccess(message, title = 'Success') {
  notifications.show({ color: 'green', title, message: String(message ?? 'Done') });
}

export function notifyError(message, title = 'Something went wrong') {
  notifications.show({ color: 'red', title, message: String(message ?? FALLBACK) });
}

// Confirm dialog; while onConfirm runs, the confirm button spins and the dialog can't be dismissed.
export function confirmAction({ title, message, confirmLabel = 'Confirm', color = 'brand', onConfirm }) {
  const modalId = modals.openConfirmModal({
    title,
    centered: true,
    children: <Text size="sm">{message}</Text>,
    labels: { confirm: confirmLabel, cancel: 'Cancel' },
    confirmProps: { color },
    closeOnConfirm: false,
    onConfirm: async () => {
      modals.updateModal({
        modalId,
        confirmProps: { color, loading: true },
        cancelProps: { disabled: true },
        closeOnClickOutside: false,
        closeOnEscape: false,
        withCloseButton: false,
      });
      try {
        await onConfirm();
      } catch (error) {
        notifyError(getErrorMessage(error));
      } finally {
        modals.close(modalId);
      }
    },
  });
  return modalId;
}
```

- [ ] **Step 8: Implement `ColorSchemeToggle.jsx`, `PageHeader.jsx`, `LoadingState.jsx`, `EmptyState.jsx`**

`src/components/ColorSchemeToggle.jsx`:

```jsx
import { ActionIcon, Tooltip, useComputedColorScheme, useMantineColorScheme } from '@mantine/core';
import { TbMoon, TbSun } from 'react-icons/tb';

export function ColorSchemeToggle() {
  const { setColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const isDark = computed === 'dark';
  return (
    <Tooltip label={isDark ? 'Light mode' : 'Dark mode'}>
      <ActionIcon variant="default" size="lg" aria-label="Toggle colour scheme" onClick={() => setColorScheme(isDark ? 'light' : 'dark')}>
        {isDark ? <TbSun size={18} /> : <TbMoon size={18} />}
      </ActionIcon>
    </Tooltip>
  );
}
```

`src/components/PageHeader.jsx`:

```jsx
import { Group, Stack, Text, Title } from '@mantine/core';

export function PageHeader({ title, description, actions }) {
  return (
    <Group justify="space-between" align="flex-end" mb="lg" gap="sm">
      <Stack gap={4}>
        <Title order={2}>{title}</Title>
        {description && <Text c="dimmed" size="sm">{description}</Text>}
      </Stack>
      {actions && <Group gap="sm">{actions}</Group>}
    </Group>
  );
}
```

`src/components/LoadingState.jsx`:

```jsx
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
```

`src/components/EmptyState.jsx`:

```jsx
import { Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import { TbInbox } from 'react-icons/tb';

export function EmptyState({ message = 'No data to display', description }) {
  return (
    <Paper withBorder radius="md" p="xl">
      <Stack align="center" gap="xs">
        <ThemeIcon size={48} radius="xl" variant="light" color="gray">
          <TbInbox size={26} />
        </ThemeIcon>
        <Text fw={600}>{message}</Text>
        {description && <Text size="sm" c="dimmed">{description}</Text>}
      </Stack>
    </Paper>
  );
}
```

- [ ] **Step 9: Implement `AppLayout.jsx`**

```jsx
import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Anchor, AppShell, Avatar, Burger, Group, Menu, NavLink, ScrollArea, Stack, Text, ThemeIcon, Title, UnstyledButton } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { TbBooks, TbChevronDown, TbLogout, TbUser } from 'react-icons/tb';
import { logout } from '../General/Axios/Axios';
import { ColorSchemeToggle } from './ColorSchemeToggle';
import { confirmAction } from './feedback';
import { getActiveLink, getNavLinks, getRoleLabel, getRoleSections, HOME_LINK } from './navLinks';

function initials(name) {
  return (name || '?').slice(0, 2).toUpperCase();
}

export function AppLayout() {
  const [opened, { toggle, close }] = useDisclosure(false);
  const location = useLocation();
  const navigate = useNavigate();
  const role = sessionStorage.getItem('myRole') || '';
  const username = sessionStorage.getItem('username') || '';
  const sections = getRoleSections(role);
  const activeTo = getActiveLink(location.pathname, [HOME_LINK, ...getNavLinks(role)]);

  useEffect(() => {
    close(); // collapse the mobile menu after navigating
  }, [location.pathname, close]);

  const handleLogout = () =>
    confirmAction({
      title: 'Log out?',
      message: 'You will need to sign in again to use the system.',
      confirmLabel: 'Log out',
      color: 'red',
      onConfirm: async () => {
        try {
          await logout();
        } finally {
          navigate('/');
        }
      },
    });

  const renderLink = (link) => (
    <NavLink
      key={link.to}
      component={Link}
      to={link.to}
      label={link.label}
      leftSection={<link.icon size={18} />}
      active={activeTo === link.to}
      variant="light"
    />
  );

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 260, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Toggle navigation" />
            <Anchor component={Link} to="/home" underline="never" c="inherit">
              <Group gap={8} wrap="nowrap">
                <ThemeIcon size="lg" radius="md"><TbBooks size={20} /></ThemeIcon>
                <Title order={4}>Research Conference</Title>
              </Group>
            </Anchor>
          </Group>
          <Group gap="xs" wrap="nowrap">
            <ColorSchemeToggle />
            <Menu position="bottom-end" width={200} withinPortal>
              <Menu.Target>
                <UnstyledButton aria-label="User menu">
                  <Group gap={8} wrap="nowrap">
                    <Avatar color="brand" radius="xl" size="sm">{initials(username)}</Avatar>
                    <Text size="sm" fw={500} visibleFrom="xs">{username}</Text>
                    <TbChevronDown size={14} />
                  </Group>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>{getRoleLabel(role) || 'Signed in'}</Menu.Label>
                <Menu.Item component={Link} to="/profile" leftSection={<TbUser size={16} />}>Profile</Menu.Item>
                <Menu.Item color="red" leftSection={<TbLogout size={16} />} onClick={handleLogout}>Log out</Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <AppShell.Section grow component={ScrollArea}>
          {renderLink(HOME_LINK)}
          {sections.map((section) => (
            <Stack key={section.key} gap={2} mt="lg">
              <Text size="xs" fw={700} c="dimmed" tt="uppercase" px="sm" mb={4}>{section.label}</Text>
              {section.links.map(renderLink)}
            </Stack>
          ))}
        </AppShell.Section>
        <AppShell.Section pt="md">
          <Text size="xs" c="dimmed">
            Created by <Anchor href="mailto:limlyang121@outlook.com" size="xs">Edy Kelvianto</Anchor>
          </Text>
          <Text size="xs" c="dimmed">Contact: +6592777067 / +6285356231234</Text>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
```

- [ ] **Step 10: Run the component tests and see them pass**

  Run: `CI=true npx react-scripts test --watchAll=false src/components`

  Expected: PASS, all tests in all 5 files.

- [ ] **Step 11: Rewire `src/App.js` to the layout route**

```jsx
import React from 'react';
import './App.css';
import Home from './Home';
import ErrorBoundary from './ErrorBoundary';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Login from './General/Login';
import LandingPage from './LandingPageComponent/LandingPage';
import ProfileUpdate from './General/ProfileUpdate';
import PageNotFound from './General/Component/PageNotFound/PageNotFound';
import AccessDenied from './General/Component/AccessDenied/AccessDenied';
import AdminRoute from './Route/AdminRoute';
import ReviewerRoute from './Route/ReviewerRoute';
import AuthorRoute from './Route/AuthorRoute';
import ConferenceRoute from './Route/ConferenceRoute';
import { AppLayout } from './components/AppLayout';

const App = () => (
  <ErrorBoundary>
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route element={<AppLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/profile" element={<ProfileUpdate />} />
          <Route path="/admin/*" element={<AdminRoute />} />
          <Route path="/author/*" element={<AuthorRoute />} />
          <Route path="/reviewer/*" element={<ReviewerRoute />} />
          <Route path="/conference/*" element={<ConferenceRoute />} />
          <Route path="/denied" element={<AccessDenied />} />
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </Router>
  </ErrorBoundary>
);

export default App;
```

  Then run `git rm -q src/Navbar/AppNavbar.js src/Navbar/AppNavbar.css src/Navbar/Footer.jsx src/Navbar/Footer.css`.

- [ ] **Step 12: `GeneralFunction.js`: notifications instead of alert and Swal**

  Replace the `Swal` import with:

```js
import { notifications } from "@mantine/notifications";
import { getErrorMessage, notifyError } from "../components/feedback";
```

  Replace `downloadFile` and `displayErrorMessage` with:

```js
export const downloadFile = async (id) => {
    const notificationId = notifications.show({
        loading: true,
        title: 'Downloading paper',
        message: 'Please wait while your file is processing…',
        autoClose: false,
        withCloseButton: false,
    });
    try {
        let response = await downloadPapersAPI(parseInt(id))
        const contentDispositionHeader = response.headers['content-disposition'];
        const filename = contentDispositionHeader.split(';')[1].trim().split('=')[1].replace(/"/g, '');
        const blob = new Blob([response.data], { type: "application/pdf" })
        saveAs(blob, filename)
        notifications.update({ id: notificationId, loading: false, color: 'green', title: 'Download ready', message: filename, autoClose: 3000, withCloseButton: true });
    } catch (error) {
        notifications.update({ id: notificationId, loading: false, color: 'red', title: 'Download failed', message: 'An unknown error occurred.', autoClose: 5000, withCloseButton: true });
    }
}

export const displayErrorMessage = (error, navigate, link) => {
    notifyError(getErrorMessage(error))
    if (link != null)
        navigate(link)
}
```

  `dateFormat`, `fullName` and `fullNameDetails` stay unchanged.

- [ ] **Step 13: `RoleCheckingFunction.jsx`: no alert during render**

```jsx
import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { notifyError } from '../components/feedback';

const RedirectToLogin = () => {
    useEffect(() => {
        notifyError('Please log in');
    }, []);
    return <Navigate to="/login" replace />;
};

const RoleCheck = ({ role, children }) => {
    const myRole = sessionStorage.getItem("myRole");
    if (myRole === null) return <RedirectToLogin />;
    if (myRole.toLowerCase() === role) return children;
    return <Navigate to="/denied" />;
};

export default RoleCheck;
```

- [ ] **Step 14: Run all tests and the build**

  Run: `CI=true npx react-scripts test --watchAll=false && npm run build`

  Expected: all tests pass, and the build compiles.

- [ ] **Step 15: Commit**

  Run: `git add -A && git commit -m "Add Mantine app shell, shared components and feedback helpers"`

### Task 3: Admin pages

**Files:**
- Modify: `src/Admin/UserList.js`, `src/Admin/UserEdit.js`, `src/Admin/UserRead.js`, `src/Admin/ProfileList.js`, `src/Admin/ProfileEdit.js`.
- Delete: `src/Admin/Admin.css`, once no file imports it.

**Interfaces:**
- Consumes: everything Task 2 produces.

- [ ] **Step 1:** Replace `UserList.js`, `UserEdit.js` and `UserRead.js` with the Pattern L, F and D code above, verbatim.
- [ ] **Step 2: `ProfileList.js` (Pattern L).** Read the file first and keep its fetch and delete API calls.
  - PageHeader: title "User Profiles", description "Roles that can be given to user accounts". Action "Add role" (`TbPlus`) → `/admin/roles/form/new`.
  - No status filter, no pagination.
  - Columns: Role, Description, Actions.
  - Actions:
    - Edit (`TbEdit`) → `/admin/roles/form/${role.role}`.
    - Delete (`TbTrash`, red): `confirmAction({ title: 'Delete role?', message: \`The role "${role.role}" will be removed.\`, confirmLabel: 'Delete', color: 'red', onConfirm })`. `onConfirm` calls the existing delete API, `notifySuccess(response)` if the API returns a message, and removes the row with `setRoles(prev => prev.filter(r => r.role !== role.role))`.
  - Empty message: "No roles to display".
- [ ] **Step 3: `ProfileEdit.js` (Pattern F).**
  - Title: "Add Role" or "Edit Role", as now.
  - Fields:
    - `TextInput` label "Role", `name="role"`. It's disabled when editing, as now.
    - `Textarea` label "Description", `name="desc"`, `autosize minRows={4}`.
  - Buttons: Cancel → `/admin/roles`, and Submit (`loading`).
  - Replace each `alert(response)` with `notifySuccess(response)`, and `alert("Rolename Must be unique")` with `notifyError('Role name must be unique')`. Keep `navigate('/admin/roles')` where it is now.
- [ ] **Step 4:** Remove `import './Admin.css'` everywhere. If `grep -rn "Admin.css" src` prints nothing, run `git rm src/Admin/Admin.css`.
- [ ] **Step 5:** Check that `grep -n "reactstrap\|alert(\|window.confirm\|Swal\|NoDataToDisplay" src/Admin/*.js` prints nothing.
- [ ] **Step 6:** Run `CI=true npx react-scripts test --watchAll=false && npm run build`. Expected: pass, compiled.
- [ ] **Step 7:** Commit with `git add -A && git commit -m "Rebuild Admin pages with Mantine"`.

### Task 4: Author pages

**Files:**
- Create: `src/components/DetailItem.jsx`. Move `DetailItem` out of `UserRead.js` and import it in both pages.
- Modify: `src/Author/PaperList.js`, `PaperEdit.js`, `PaperRead.js`, `PaperReview.js`, `PaperPublishList.js`.
- Delete: `src/Author/PaperRead.css`.

**Interfaces:**
- Produces: `<DetailItem label>{children}</DetailItem>` from `src/components/DetailItem.jsx`.

- [ ] **Step 1: Move `DetailItem`.** Create `src/components/DetailItem.jsx` with the exact `DetailItem` code from Pattern D, as a named export. In `UserRead.js`, delete the local definition and add `import { DetailItem } from '../components/DetailItem';`.
- [ ] **Step 2: `PaperList.js` (Pattern L).** Keep the existing fetch, total and page state.
  - PageHeader: "My Papers", description "Papers you have submitted". Action "Add paper" → `/author/papers/form/new`.
  - Columns: Title, Filename, Uploaded (`dateFormat`), Actions.
  - Actions:
    - Read (`TbEye`) → `/author/papers/read/:id`.
    - Edit (`TbEdit`) → `/author/papers/form/:id`.
    - Download (`TbDownload`) → `downloadFile(paper.paperID)`.
    - Delete (`TbTrash`, red, using the same enable condition as today) → `confirmAction({ title: 'Delete paper?', message: \`"${title}" will be permanently deleted.\`, confirmLabel: 'Delete', color: 'red', onConfirm })`, then remove the row.
  - When delete isn't allowed, show a disabled Delete button wrapped in `<Tooltip label="Can't delete: bidding is closed">` around a `<span>`. This replaces the `alert`.
  - Add `<TablePagination total={totalPapers} page={currentPage} onChange={setCurrentPage} />`.
- [ ] **Step 3: `PaperEdit.js` (Pattern F).**
  - Fields:
    - Title: `TextInput`, required, `name="paperInfo.title"`.
    - Filename: `TextInput`, `readOnly`, `value={paperInfo.filename}`, description "Set from the uploaded file".
    - When `id === 'new'`, a `Dropzone` (from `@mantine/dropzone`) with `accept={PDF_MIME_TYPE}`, `maxFiles={1}`, `multiple={false}`, and `onDrop={(files) => handleFile(files[0])}`. `handleFile(file)` contains today's `handleFileUpload` body with `event.target.files[0]` replaced by `file`. `onReject` calls `notifyError('Please choose a single PDF file')`.
    - Description: `Textarea`, `autosize minRows={8}`.
  - Inside the Dropzone: `<Dropzone.Idle><TbFileTypePdf size={40} /></Dropzone.Idle>`, `<Dropzone.Accept><TbUpload size={40} /></Dropzone.Accept>`, `<Dropzone.Reject><TbX size={40} /></Dropzone.Reject>`, plus text "Drag a PDF here or click to choose". Below it: the chosen filename, or "No file chosen".
  - Submit: wrap both branches in `try/catch` (bug fix). `alert(response)` becomes `notifySuccess(response)`, `alert(error)` becomes `notifyError(getErrorMessage(error))`, and `setIsLoading(false)` stays in the catch.
  - Submit button with `loading={isLoading}`. The page loader is `<LoadingState variant="page" />`.
- [ ] **Step 4: `PaperRead.js` (Pattern D).**
  - PageHeader: title is the paper title; actions are a "View reviews" button (`TbStar`) → `/author/papers/${paperID}/review`.
  - Card: `DetailItem`s for Status (`<StatusBadge status={myPaper.status} />`), Filename, Uploaded (`dateFormat`), and Description spanning the full width (`<SimpleGrid>` then a separate `<Stack>` for Description).
  - Remove `import 'bootstrap/dist/css/bootstrap.min.css'` and `./PaperRead.css`, then run `git rm src/Author/PaperRead.css`.
- [ ] **Step 5: `PaperReview.js`.** Read it first and keep its fetch.
  - Header "Paper Reviews". When there are reviews, show `<Text>` "Average rating" plus `<Rating value={average} fractions={2} readOnly />` and the number to 2 decimals.
  - Each review is a `<Card>` with:
    - `<Group justify="space-between">`: reviewer name (bold, from the same fields as today) and `<Rating value={review.rate} readOnly />`.
    - `<Text mt="sm">{review.comment}</Text>`.
  - If there are no reviews: `<EmptyState message="No reviews yet" />`.
- [ ] **Step 6: `PaperPublishList.js` (Pattern L).**
  - Status `SegmentedControl` with All / Accept / Reject (same values).
  - The date filter `Input type="select"` becomes a `<Select label="Uploaded within" data={…same options…} value={String(dateLimit)} onChange={(v) => changeDateLimit(v)} allowDeselect={false} w={200} />`. Keep the option values the page has today.
  - Columns: Title, Author, Uploaded, Status (`StatusBadge`), Actions (Check review `TbStar` → `/author/papers/:id/review`; Download `TbDownload`).
  - Pagination as today.
- [ ] **Step 7:** Check that `grep -n "reactstrap\|alert(\|window.confirm\|Swal\|NoDataToDisplay" src/Author/*.js` prints nothing.
- [ ] **Step 8:** Run `CI=true npx react-scripts test --watchAll=false && npm run build`. Expected: pass, compiled.
- [ ] **Step 9:** Commit with `git add -A && git commit -m "Rebuild Author pages with Mantine"`.

### Task 5: Reviewer pages

**Files:**
- Modify: `src/Reviewer/ReviewerBid.js`, `ReviewerBidStatus.js`, `ReviewerReviewList.js`, `ReviewerReviewForm.js`.

- [ ] **Step 1: `ReviewerBid.js` (Pattern L).**
  - PageHeader: "Bid Papers", description "Choose papers you would like to review".
  - `SegmentedControl` with "Available" (`bid`) and "Hidden" (`hide`), calling `changeStatus`.
  - Columns: Title, Uploaded, Author (`fullName(paper)`), Actions.
  - Drop the hidden-input `<Form>`s. Build each payload directly, using the same keys and values:
    - Blacklist: `{ reviewer: { reviewerID: id }, paper: { paperID: paper.paperID } }`.
    - Bid: `{ paper: { paperID: paper.paperID }, reviewer: { reviewerID: id }, status: "" }`.
  - **Available** row actions:
    - Download.
    - Bid (`TbGavel`, green): `confirmAction({ title: 'Bid on this paper?', message: 'The conference chair will review your bid.', confirmLabel: 'Place bid', color: 'green', onConfirm: async () => { notifySuccess(await addToBidAPI(bid), 'Bid placed'); remove(paper.paperID); } })`.
    - Hide (`TbEyeOff`, red): confirm "Hide this paper?" → `addToBlackListAPI`, then remove the row.
  - **Hidden** row action: Show (`TbEye`): confirm "Show this paper again?" → `DeleteFromBlackListAPI`, then remove the row.
  - `remove = (paperID) => setDisplayPaper(prev => prev.filter(i => parseInt(i.paperID) !== parseInt(paperID)))`.
  - Pagination as today.
- [ ] **Step 2: `ReviewerBidStatus.js` (Pattern L).**
  - PageHeader "Bid Status".
  - `SegmentedControl` with Pending / Accept / Reject (same values).
  - Columns: Status (`StatusBadge`), Title, Filename, Actions.
  - Actions by status:
    - **Pending:** Download, and Unbid (red): confirm "Withdraw this bid?" → `deleteFromBidAPI(bid.bidID)` → `notifySuccess` → remove the row.
    - **Accept:** "Review it" (`TbStar`) → `/reviewer/review/${bid.bidID}/new`.
    - **Reject:** `<Text size="sm" c="red">You were not selected to review this paper</Text>`, which replaces the non-functional red button.
- [ ] **Step 3: `ReviewerReviewList.js` (Pattern L).**
  - PageHeader "Review List".
  - `SegmentedControl` with "To review" (`Pending`) and "Reviewed" (`Complete`).
  - **Pending** rows: Review (`TbStar`) → `/reviewer/review/${bid.bidID}/new`, and Download.
  - **Complete** rows: "Edit review" (`TbEdit`) → `/reviewer/review/${review.reviewID}/edit`, under the same condition as today. Otherwise it's a disabled button in a `Tooltip` reading "Paper is ready to be accepted/rejected", which replaces the `alert`.
  - Keep the columns the page shows today. Pagination as today.
- [ ] **Step 4: `ReviewerReviewForm.js` (Pattern F).**
  - Title "Add Review" or "Edit Review", as now.
  - Rating: `<Rating value={Number(reviews.rate)} onChange={(v) => setReviews(prev => ({ ...prev, rate: v }))} size="lg" />`, with an "Rating" label above it. Keep a 1–5 range; guard with `if (v >= 1)` so it can't be cleared to 0.
  - Comment: `<Textarea label="Comment" name="comment" autosize minRows={6} … />`.
  - Submit with `loading={buttonLoading}`. `alert(response)` becomes `notifySuccess(response)`.
  - Drop the unused `options` array.
- [ ] **Step 5:** Check that `grep -n "reactstrap\|alert(\|window.confirm\|Swal\|NoDataToDisplay" src/Reviewer/*.js` prints nothing.
- [ ] **Step 6:** Run `CI=true npx react-scripts test --watchAll=false && npm run build`. Expected: pass, compiled.
- [ ] **Step 7:** Commit with `git add -A && git commit -m "Rebuild Reviewer pages with Mantine"`.

### Task 6: Conference Chair pages

**Files:**
- Modify:
  - `src/ConferenceChair/ConferenceReviewerBid.js`
  - `ConferencePaperList.js`
  - `ConferenceCheckReviewerBidProcess.js`
  - `ConferenceAllReviewerReviews.js`
  - `Component/PaperData.js`, `Component/BidData.js`, `Component/HistoryData.js`
  - `Component/AllReviewsForSpecifiedPaper.js`

- [ ] **Step 1: `ConferenceReviewerBid.js` (Pattern L).**
  - PageHeader "Reviewer Bid".
  - `SegmentedControl` with Pending / Accept / Reject (same values).
  - A second small `SegmentedControl` labelled "Sort by", with options "Date" (`id`, which calls `sortListByID`) and "Title" (`title`, which calls `sortListByTitle`).
  - Columns: Author, Reviewer, Title, Actions.
  - Actions:
    - **Pending:** Accept (`TbCheck`, green, confirm "Accept this bid?") → `AcceptBidAPI`, and Reject (`TbX`, red, confirm "Reject this bid?") → `RejectBidAPI`.
    - **Accept and Reject:** "Move to pending" (`TbRestore`, confirm "Move this bid back to pending?") → `cancelBidAPI`.
  - Each success calls `notifySuccess(response)`, then `setBids(prev => prev.filter(i => i.bidID !== bid.bidID))`.
  - Remove the `react-icons/fa` and `react-icons/md` imports.
- [ ] **Step 2: `ConferencePaperList.js` and its row components (Pattern L).**
  - PageHeader "Publish Papers".
  - `SegmentedControl` with "Bidding open" (`Pending`), "Ready" (`Ready`) and "History" (`History`).
  - The table shell moves into `ConferencePaperList`. `PaperData`, `BidData` and `HistoryData` return `Table.Tr` rows using `Table.Td`.
  - Their "No Paper" rows become `<Table.Tr><Table.Td colSpan={n}><Text ta="center" c="dimmed" py="md">No papers</Text></Table.Td></Table.Tr>`.
  - Buttons:
    - `PaperData`: "Close bidding" (`TbLock`).
    - `BidData`: "Bid status" (`TbListCheck`) → `/conference/papers/:id/bids`, and "Accept/Reject" (`TbGavel`). Accept/Reject is enabled when `allReviewed`; otherwise it's disabled in a `Tooltip` reading "All reviews must be complete first".
    - `HistoryData`: "See reviews" (`TbStar`) → `/conference/papers/:id/reviews/Complete`.
  - The close-bidding `window.confirm` and `alert` in `ConferencePaperList` become `confirmAction({ title: 'Close bidding?', message: 'Reviewers will no longer be able to bid on this paper.', confirmLabel: 'Close bidding', onConfirm })`. `onConfirm` calls `notifySuccess(response)` and then does what the page does today after closing.
  - `BidData`'s local `fullName` and `dateFormat` duplicates are replaced by imports from `../../General/GeneralFunction`.
- [ ] **Step 3: `ConferenceCheckReviewerBidProcess.js` (Pattern L).**
  - PageHeader "Bid Status".
  - Columns: Reviewer, Paper uploaded, Bid date, Status (`StatusBadge`), Action.
  - Unbid (red): when `status === "Complete"`, it's disabled in a `Tooltip` reading "Review already completed". Otherwise it confirms "Remove this bid?" → `deleteFromBidAPI` → `notifySuccess` → remove the row.
  - Below the table: an "Accept/Reject" button (`TbGavel`) → `/conference/papers/${id}/reviews/Ready`. It's enabled only when every bid is Complete; otherwise it's disabled with the tooltip "All reviews must be complete first".
- [ ] **Step 4: `ConferenceAllReviewerReviews.js` and `AllReviewsForSpecifiedPaper.js`.**
  - The invalid-status `alert("illegal Modify of parameters")` becomes `notifyError('Invalid page address')`, followed by the same `navigate(-1)`.
  - Each review is a `<Card>`: reviewer name, read-only `Rating`, comment.
  - Above the cards: "Average rating" with `<Rating value={Number(ave)} fractions={2} readOnly />` and `{ave}`.
  - When `status === "Ready"`: Accept (green) and Reject (red), each through `confirmAction` ("Publish this paper?" / "Reject this paper?"). `onConfirm` calls `notifySuccess(response)` and then `navigate('/home')`.
- [ ] **Step 5:** Check that `grep -rn "reactstrap\|alert(\|window.confirm\|Swal\|NoDataToDisplay\|react-icons/fa\|react-icons/md" src/ConferenceChair` prints nothing.
- [ ] **Step 6:** Run `CI=true npx react-scripts test --watchAll=false && npm run build`. Expected: pass, compiled.
- [ ] **Step 7:** Commit with `git add -A && git commit -m "Rebuild Conference Chair pages with Mantine"`.

### Task 7: Landing, login, home, profile and error pages

**Files:**
- Modify:
  - `src/LandingPageComponent/LandingPage.js`
  - `src/LandingPageComponent/Text Content/LandingText.jsx` (data only)
  - `src/General/Login.js`, `src/General/ProfileUpdate.js`
  - `src/Home.js`, `src/ErrorBoundary.js`
  - `src/General/Component/PageNotFound/PageNotFound.jsx`, `src/General/Component/AccessDenied/AccessDenied.jsx`
- Create: `src/App.test.jsx` (smoke test).
- Delete:
  - `src/LandingPageComponent/ChangeLog/`, `SideBox/`, `Button/`
  - `src/LandingPageComponent/LandingPage.css`, `Text Content/LandingText.css`
  - `src/General/Login.css`, `src/Home.css`
  - `src/General/Component/*/*.css`
  - the `react-modal` package

- [ ] **Step 1: Write the failing smoke test `src/App.test.jsx`**

```jsx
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
```

- [ ] **Step 2: Run it and see it fail**

  Run: `CI=true npx react-scripts test --watchAll=false src/App.test.jsx`

  Expected: FAIL. There's no level-1 "Research Conference" heading or "Try the demo" link yet, and react-modal may throw on `setAppElement('#root')`.

- [ ] **Step 3: Rewrite `LandingText.jsx` as data only**

  Export arrays and keep every existing string:
  - `nextUpdate`: the 6 items.
  - `howItWorks`: the 7 steps.
  - `howItWorksNotes`: the 2 notes.
  - `demoAccountNotes`: the 3 notes.
  - `changeLog`: the 7 items moved from `NewChangeBox.jsx`.
  - `demoAccounts`: `[{ username: 'admin', role: 'Admin' }, { username: 'author', role: 'Author' }, { username: 'reviewer', role: 'Reviewer' }, { username: 'conference', role: 'Conference Chair' }]`.
  - `DEMO_PASSWORD = 'test123'`.
  - `profileLinks`: LinkedIn and GitHub URLs from `MyInfoBox.jsx`.
  - `codeLinks`: the React and Spring repo URLs.

- [ ] **Step 4: Rewrite `LandingPage.js`**

  Use `Container size="lg"`. The sections, in order:
  1. **Header bar:** `Group justify="space-between"` with the logo (`ThemeIcon` `TbBooks` plus "Research Conference"), `ColorSchemeToggle`, and a "Log in" `Button` → `/login`.
  2. **Hero:**
     - `Title order={1}` "Research Conference" and a `Text size="xl" c="dimmed"`: "A paper submission, bidding and review system — authors submit, reviewers bid and review, the conference chair decides."
     - `Group`: `Button size="lg"` "Try the demo" (`TbRocket`) → `/login`, plus `Button variant="default"` for each of the two code repos (`TbBrandGithub`, `component="a" target="_blank" rel="noreferrer noopener"`).
  3. **"Demo accounts" card:**
     - A Mantine `Table` with Username (monospace), Password `test123`, Role. Each username cell has a `CopyButton` (`ActionIcon` `TbCopy` / `TbCheck`, with a `Tooltip` reading "Copied"/"Copy").
     - Then a `List` of `demoAccountNotes`.
  4. **"How it works" card:** `<Timeline active={howItWorks.length} bulletSize={24} lineWidth={2}>` with one `Timeline.Item` per step (`title={\`Step ${i + 1}\`}`, body text = the step). Below it, an `Alert variant="light" icon={<TbInfoCircle/>} title="Notes"` containing a `List` of `howItWorksNotes`.
  5. **`SimpleGrid cols={{ base: 1, md: 2 }}`:** a "What's new" card (`TbSparkles`, `List` of `changeLog`) and a "Coming next" card (`TbCalendar`, numbered `List type="ordered"` of `nextUpdate`).
  6. **Footer:**
     - `Divider`.
     - "Created by" `Anchor href="mailto:limlyang121@outlook.com"` "Edy Kelvianto", plus "Contact: +6592777067 / +6285356231234".
     - LinkedIn (`TbBrandLinkedin`) and GitHub (`TbBrandGithub`) `ActionIcon` links.

  Everything uses theme colours only, so dark mode works.

- [ ] **Step 5: Delete the old landing side widgets and react-modal**

  Run: `git rm -rq "src/LandingPageComponent/ChangeLog" "src/LandingPageComponent/SideBox" "src/LandingPageComponent/Button" src/LandingPageComponent/LandingPage.css "src/LandingPageComponent/Text Content/LandingText.css" && npm uninstall react-modal`

- [ ] **Step 6: Rewrite `Login.js`**

  The logic stays: `handleSubmit`, `LoginUser`, `storeTokenData`, `navigate('/home')`, the error state and `<LoginSessionCheck />`.

  Layout:
  - `<SimpleGrid cols={{ base: 1, md: 2 }} spacing={0} mih="100vh">`.
  - Left side, hidden on mobile with `visibleFrom="md"`: a `BackgroundImage src="/img/loginimage.jpeg"`.
  - Right side: `Center` › `Paper withBorder p="xl" radius="md" w="100%" maw={420}` containing:
    - `Title order={2}` "Welcome back!" and `Text c="dimmed"` "Sign in to continue".
    - The form:
      - `TextInput label="Username" name="username" required autoComplete="username"`.
      - `PasswordInput label="Password" name="password" required autoComplete="current-password"`. This fixes the label bug and the duplicate ids.
      - On error, `Alert color="red" variant="light" icon={<TbAlertCircle/>}` showing `errorMessages`.
      - `Button type="submit" fullWidth loading={loading}` "Sign in".
    - `Anchor component={Link} to="/"` "← Back to the home page" with the hint "Demo accounts are listed there".

  Fix the existing crash on network errors (`error.response` undefined) by using `setErrorMessages(getErrorMessage(error))`. Delete `Login.css`.

- [ ] **Step 7: `ProfileUpdate.js` (Pattern F)**
  - Fields: Username (read-only if it is today, otherwise unchanged), First and last name in a 2-column `SimpleGrid`, Email with the same pattern, Height and Weight in a 2-column `SimpleGrid` with the same patterns.
  - Save uses `loading`. `alert(report)` becomes `notifySuccess(report)`.
  - Cancel goes to `/home` (bug fix).
  - Remove the `FormGroup` and `reactstrap` imports.

- [ ] **Step 8: `Home.js`**
  - `PageHeader title={\`Welcome, ${username}\`} description={getRoleLabel(role) ? \`Signed in as ${getRoleLabel(role)}\` : undefined}`.
  - `SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}`: one `Card component={Link} to={link.to}` per `getNavLinks(role)` entry, with a `ThemeIcon size="xl" variant="light"` showing `<link.icon size={24}/>`, `Text fw={600}` showing the label, and `Text size="sm" c="dimmed"` "Open {label}".
  - Delete `Home.css` and the background image reference.

- [ ] **Step 9: `PageNotFound.jsx` and `AccessDenied.jsx`**

  Each one is:

```jsx
import { Button, Center, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { TbMoodSad } from 'react-icons/tb'; // AccessDenied: TbLock, title "Access denied", text "You don't have permission to view this page."

export default function PageNotFound() {
  return (
    <Center mih="60vh">
      <Stack align="center" gap="sm">
        <ThemeIcon size={64} radius="xl" variant="light" color="gray"><TbMoodSad size={36} /></ThemeIcon>
        <Title order={2}>Page not found</Title>
        <Text c="dimmed">The page you are looking for doesn't exist.</Text>
        <Button component={Link} to="/home" mt="sm">Go home</Button>
      </Stack>
    </Center>
  );
}
```

  Then delete both `.css` files.

- [ ] **Step 10: `ErrorBoundary.js` fallback screen**

  Keep the class, but replace the `alert` and `return null` in `render` with:

```jsx
      return (
        <Center mih="100vh" p="md">
          <Stack align="center" gap="sm">
            <Title order={2}>Something went wrong</Title>
            <Text c="dimmed">Please try again later.</Text>
            <Button onClick={() => window.location.assign('/home')}>Go home</Button>
          </Stack>
        </Center>
      );
```

  Use `import { Button, Center, Stack, Text, Title } from '@mantine/core';`. The boundary sits inside `MantineProvider`, so these work.

- [ ] **Step 11: Run all tests and the build**

  Run: `CI=true npx react-scripts test --watchAll=false && npm run build`

  Expected: all pass, including `App.test.jsx`, and the build compiles.

- [ ] **Step 12: Commit**

  Run: `git add -A && git commit -m "Rebuild landing, login, home, profile and error pages with Mantine"`

### Task 8: Remove the old libraries, clean up, final check

**Files:**
- Modify: `package.json`, `package-lock.json`, `src/index.js`, `src/index.css`, `src/App.css`.
- Delete: `src/General/GeneralDisplay.js`, `src/General/GeneralDisplay.css`, plus any CSS file that `grep` shows nothing imports.

- [ ] **Step 1: Confirm nothing uses the old libraries**

  Run: `grep -rn "reactstrap\|sweetalert2\|Swal\|bootstrap\|NoDataToDisplay\|window.confirm\|alert(" src`

  Expected: no output. Fix any hits using the rules of the task that owns that file.

- [ ] **Step 2: Remove the packages**

  Run: `npm uninstall reactstrap bootstrap sweetalert2`

  Then delete the `bootstrap.min.css` import line from `src/index.js`.

- [ ] **Step 3: Delete `GeneralDisplay` and any CSS no file imports**

  Run `git rm src/General/GeneralDisplay.js src/General/GeneralDisplay.css`. Then, for each remaining `src/**/*.css` file other than `index.css` and `App.css`, check `grep -rn "<basename>" src`, and `git rm` it if nothing imports it.

- [ ] **Step 4: Trim the global CSS**

  `src/App.css`: delete everything (all of it is template or Bootstrap overrides) and delete the `import './App.css'` lines from `App.js` and `Home.js`. Then `git rm src/App.css`.

  Replace `src/index.css` with:

```css
body {
  margin: 0;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

- [ ] **Step 5: Tests and build**

  Run: `CI=true npx react-scripts test --watchAll=false && npm run build`

  Expected: pass, compiled. Then `npm ls --depth=0` must show no reactstrap, bootstrap, sweetalert2, react-modal or @material-ui.

- [ ] **Step 6: Commit**

  Run: `git add -A && git commit -m "Remove reactstrap, Bootstrap and sweetalert2; clean up CSS"`

- [ ] **Step 7: Manual pass in the browser** (not committed)

  1. Temporarily set `src/AxiosUrl.js` to `http://localhost:8080/api`.
  2. Run `npm run dev`.
  3. Test each role:
     - **Logged out:** landing page and copy buttons; log in with a wrong password to see the error.
     - **admin:** users (filter, paging, read, edit, add, deactivate/activate with confirm), roles (add, edit, delete).
     - **author:** papers (add with PDF drop, edit, read, reviews, delete confirm, download), publication (filters, paging).
     - **reviewer:** bid (bid, hide, show), bid status (unbid), reviews (review form with stars, edit).
     - **conference:** reviewer bid (accept, reject, move to pending, sort), publication (close bidding, bid status, unbid, accept/reject).
     - **Everyone:** profile, log out confirm, 404, denied.
  4. Check light mode, dark mode, and a mobile width (burger menu).
  5. Take screenshots for the user.
  6. Afterwards, `git checkout src/AxiosUrl.js` and confirm `git status` is clean.
