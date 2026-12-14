# Mantine UI revamp: design

Date: 2026-12-14
Branch: `mantine-revamp`

## Goal

Give the whole front end a new, consistent look built on Mantine, without changing what any page does.

The rule for every page: **same routes, same API calls, same flows. Only the look changes.** The only behaviour changes are the small bug fixes listed under "Bug fixes" and the UX swaps listed under "Feedback".

## Non-goals

- No backend changes, and no new endpoints.
- No new features: no search, no stats dashboards, no merged pages.
- No build-tool migration: this stays on Create React App. Moving to Vite is a separate, later task.
- No form library: the existing controlled-state handling (`name="a.b"` plus `handleChange`) is kept.

## Decisions

| Topic | Decision |
|---|---|
| Scope | New look, same features |
| Tech base | React 19, Mantine 9, and the existing CRA build (`react-scripts` 5) |
| Layout | Sidebar app shell for logged-in pages |
| Colour scheme | Light and dark; defaults to the OS setting, a header toggle switches it, and the choice is remembered |
| Primary colour | Blue, matching the current `#006DCC` |
| Font | Inter, replacing Josefin Sans |
| Icons | Tabler icons from the already-installed `react-icons` (`react-icons/tb`) |

Why React 19: Mantine 9 (latest, 9.9.x) requires `react@^19.2`. Mantine 8.3 still supports React 18, but its last release was in March 2026. The codebase uses nothing that React 19 removes: it already uses `createRoot`, and it has no `propTypes`, `defaultProps`, string refs or `findDOMNode`.

## Dependencies

**Add:** `@mantine/core`, `@mantine/hooks`, `@mantine/notifications`, `@mantine/modals` and `@mantine/dropzone`, all 9.x.

**Upgrade:**
- `react` and `react-dom` to `^19.2`.
- `@testing-library/react` to 16, plus `@testing-library/dom`, which it now needs.

**Remove:**
- `@material-ui/core`. This is the cause of the current `npm install` ERESOLVE error.
- `reactstrap`, `bootstrap`, `sweetalert2`, `react-modal`.
- `react-slick`, `slick-carousel`, `react-swipeable`, `react-drag-drop-files`. These are unused, or used only by dead code.

**Keep unchanged:** `axios`, `date-fns`, `file-saver`, `jwt-decode`, `react-icons`, `react-router-dom`, `react-scripts`, `serve`, `web-vitals`, `@testing-library/jest-dom` and `@testing-library/user-event`.

**React 19 peer conflicts:** these locked versions don't allow React 19:
- `@material-ui/core` 4.12.4
- `react-modal` 3.16.1
- `react-slick` 0.30.2
- `react-swipeable` 7.0.1
- `react-drag-drop-files` 2.3.9

`reactstrap` 9 (`>=16.8`) and `react-router-dom` 6.8 (`>=16.8`) are fine. So step 1 must:
- Remove `@material-ui/core`. All 21 `CircularProgress` imports become Mantine `Loader`, and the one `FormGroup` import comes from reactstrap.
- Delete the dead files and their packages (`react-slick`, `slick-carousel`, `react-swipeable`, `react-drag-drop-files`).
- Bump `react-modal` to `^3.16.3`, which allows React 19. It's still used by the landing page until step 7.

**Build risk:** CRA is unmaintained. Step 1 of the delivery installs Mantine 9 and runs `npm run build` before any page work. If the CRA webpack or PostCSS setup can't build Mantine 9, stop and revisit the tech base (the fallback is Vite).

## Architecture

### App setup (`src/index.js`)

- Import `@mantine/core/styles.css`, `@mantine/notifications/styles.css` and `@mantine/dropzone/styles.css`. These replace `bootstrap/dist/css/bootstrap.min.css`.
- Wrap `<App />` in `MantineProvider` (theme, `defaultColorScheme="auto"`), then `ModalsProvider`, then `Notifications`.
- `public/index.html`:
  - Load Inter from Google Fonts.
  - Add Mantine's inline colour-scheme script, so dark mode doesn't flash on load.
  - Set the page title to the app name.

### Theme (`src/theme.js`)

- One `createTheme` call: primary colour blue, Inter font family, default radius `md`.
- Card and Paper defaults: border plus a soft shadow.
- All custom styling uses Mantine CSS variables, so it works in both colour schemes.

### Routing (`src/App.js`)

- Landing (`/`) and login (`/login`) render without the shell, as they do today.
- Every other route sits under a parent layout route, `<Route element={<AppLayout />}>`, which renders the shell around an `<Outlet />`. `AppNavbar` no longer has to check `location.pathname` to hide itself.
- The URLs don't change. `RoleCheck` and the per-role route files keep working the same way.
- Removed: `/author/test`, which was the Google Drive test page.

### Shared components (`src/components/`)

| Unit | What it does | Interface |
|---|---|---|
| `AppLayout` | Mantine `AppShell`. **Header:** burger (mobile), app name linking to `/home`, `ColorSchemeToggle`, and a user menu (initials avatar, username, Profile, Log out). **Sidebar:** Home plus the current role's links (icon, active state), with the footer credit at the bottom. | No props; reads `sessionStorage.myRole` and `username`, updates on route change |
| `navLinks.js` | Data only: the links for each role, so the sidebar and the Home shortcut cards share them | `getNavLinks(role) → [{ label, to, icon }]` |
| `ColorSchemeToggle` | Sun/moon icon button | No props |
| `PageHeader` | Page title, optional subtitle, actions on the right | `title`, `description?`, `actions?` |
| `LoadingState` | Skeleton placeholder (table rows or a centred loader) | `variant?: 'table' \| 'page'` |
| `EmptyState` | Replaces `NoDataToDisplay` | `message?` |
| `TablePagination` | Mantine `Pagination`. The page size stays at 5, and so does the page-calculation logic | `total`, `page`, `onChange`, `pageSize = 5` |
| `StatusBadge` | One colour per paper or bid status (Pending, Accept, Reject, Complete, Ready) | `status` |
| `feedback.js` | `confirmAction({ title, message, confirmLabel, color, onConfirm })` opens a Mantine confirm modal and keeps the confirm button loading while `onConfirm` runs. It closes on success; on failure it shows an error notification. Also `notifySuccess(message)` and `notifyError(message)` | Functions |

### Changes to `src/General/GeneralFunction.js`

- `displayErrorMessage`: shows an error notification instead of `alert()`. The signature and navigate behaviour stay the same.
- `downloadFile`: shows a loading notification, then updates it to success or failure, instead of sweetalert2.
- `dateFormat`, `fullName` and `fullNameDetails` are unchanged.

### Feedback: every `alert()`, `window.confirm()` and `Swal`

| Today | After |
|---|---|
| `window.confirm(...)` before an API call | `confirmAction(...)`: a modal with a loading confirm button |
| Sweetalert2 confirm with `preConfirm` loader (ReviewerBid, ReviewerBidStatus, ConferenceReviewerBid, ConferenceCheckReviewerBidProcess) | `confirmAction(...)`, same behaviour |
| `alert(responseMessage)` after success | `notifySuccess(responseMessage)` |
| `alert(error...)` / `displayErrorMessage` | `notifyError(...)` |
| `alert("Can't delete …")` on a disabled-looking button | A disabled button with a `Tooltip` explaining why |
| Logout `window.confirm` | `confirmAction` |
| ErrorBoundary `alert` and blank page | A fallback screen with a "Go home" button |
| `RoleCheck` `alert("Please Login")` | `notifyError("Please log in")`, then redirect as now |

## Page patterns

### List pages

These are UserList, ProfileList, PaperList, PaperPublishList, ReviewerBid, ReviewerBidStatus, ReviewerReviewList, ConferenceReviewerBid, ConferencePaperList (with `PaperData`, `BidData`, `HistoryData`) and ConferenceCheckReviewerBidProcess.

- `PageHeader` with the page's primary action ("Add user", "Add role", "Add paper").
- **Status filters:** a `SegmentedControl` replaces the coloured button rows. It drives the same `status` state values as today.
- **Sort radios** (ConferenceReviewerBid): a small `SegmentedControl`. The PaperPublishList date filter becomes a Mantine `Select`.
- **Table:**
  - Mantine `Table` (striped, highlight on hover) inside a `Paper`, wrapped in `Table.ScrollContainer` for small screens.
  - Header colour comes from the theme, which replaces the global `thead { background: #006DCC }` rule.
- **Row actions:**
  - Compact buttons with icons.
  - Destructive actions are red and always go through `confirmAction`.
  - Disabled actions get a `Tooltip` explaining why.
- **States and paging:** `LoadingState` while loading, `EmptyState` when there's no data, and `TablePagination` where pagination exists today.

### Forms

These are UserEdit, ProfileEdit, ProfileUpdate, PaperEdit, ReviewerReviewForm and UserRead's reset-password form.

- Mantine `TextInput`, `PasswordInput`, `Select` and `Textarea` in a centred `Paper` with a max width.
- **Same validation attributes:** `required`, `minLength`, and the existing patterns for email and numeric height and weight.
- **`Select`:** its `onChange` returns a value, not an event, so a small adapter calls the existing `handleChange` logic.
- **Submit buttons:** use the `loading` prop instead of being replaced by a spinner.
- **PaperEdit (new paper):** a `Dropzone` that accepts one PDF and shows the chosen file name. The read-only filename field and the FormData upload logic stay.
- **ReviewerReviewForm:** the 1–5 rating `Select` becomes a Mantine `Rating`. It still stores a number in `rate`.

### Detail pages

These are PaperRead, UserRead, PaperReview and ConferenceAllReviewerReviews (with `AllReviewsForSpecifiedPaper`).

- A card with a label/value layout. This replaces the disabled inputs and `<h6>` lines.
- Paper status shown with `StatusBadge`.
- **Reviews:** a card per review (reviewer name, comment, read-only `Rating`). The average rating sits at the top, and the Accept/Reject buttons at the bottom when the status is `Ready`.

## Public and general pages

- **Landing (`/`):** the same content, restructured.
  - **Top section:** app name, a one-line description, a "Try the demo" button (to `/login`), and LinkedIn and GitHub links plus the two code-repository links. These replace the `MyInfoBox` hover tab and the fixed `TrySystem` button.
  - **How it works:** a Mantine `Timeline` with the 7 steps and the 2 notes.
  - **Demo accounts:** admin, author, reviewer and conference, password `test123`, with `CopyButton`s, plus the existing notes.
  - **What's new and Coming next:** two cards side by side. They replace the `NewChangeBox` side tab and react-modal.
  - The light/dark toggle sits in the top right.
- **Login (`/login`):** keeps the split layout (photo left, hidden on mobile; form right). `TextInput` and `PasswordInput`, errors shown in a red `Alert`, a loading submit button, and a link back to `/`.
- **Home (`/home`):** a welcome card ("Welcome, {username}" plus the role) and shortcut cards built from `getNavLinks(role)`. This replaces the broken `/img/background.png` image.
- **PageNotFound, AccessDenied:** a centred title and message with a "Go home" button.

## Bug fixes included

These are only in code being rewritten anyway:

1. Login: the password field label says "Username", and both inputs share `id="floatingInput"`.
2. UserList: the logged-in admin's own row renders as an empty `<tr>`. It will be filtered out instead.
3. UserList: the invalid button `size="smcurrentUsers"`.
4. PaperEdit: updating an existing paper has no try/catch.
5. ProfileUpdate: Cancel goes to `/admin/users` for every role. It will go to `/home`.
6. Home: references `/img/background.png`, which isn't in the repo.

## Deleted files

The dead files below are deleted in step 1. The unused CSS is deleted in step 8.

- `src/LandingPage.js`, `src/LandingPage.css`. The live landing page is `LandingPageComponent/LandingPage.js`.
- `src/LandingPageComponent/DotBox.*`, `BoxContent.jsx`, and everything under `Slider/`.
- `src/ConferenceChair/ConferencePaperReview.js`. It isn't routed.
- `src/Security/Access-Denied.jsx` and `src/Security/AuthorizedCheck.jsx` (empty).
- `src/Author/Test/` and its `/author/test` route.
- Page CSS files that become unused once their pages are rebuilt, and `App.css` rules left over from the CRA template (`.App-logo`, `.App-header`, `.App-link`, the global `thead` and `fieldset` overrides, and the Josefin Sans import).

## Testing and verification

- **Build:** `npm run build` must pass after every delivery step.
- **Unit tests:** these replace the stock `App.test.js`, which looks for "learn react" and always fails.
  - `navLinks`: each role returns the right links.
  - `AppLayout`: the sidebar shows only the current role's links.
  - `confirmAction`: `onConfirm` runs only when the user confirms, not when they cancel.
  - `TablePagination`: the page count is computed from `total` and `pageSize`.
- **Manual pass in a browser:**
  - Point `getAxiosLink()` at `http://localhost:8080/api` temporarily, and don't commit that change.
  - Log in as each of the 4 demo accounts and click through every page, including create, edit, delete and confirm flows.
  - Check light mode, dark mode and a mobile width.
  - Send screenshots to the user for review.

## Delivery

All work goes on branch `mantine-revamp`, with one commit per step:

1. Packages (React 19, Mantine 9), theme and providers. This step also:
   - swaps the Material-UI spinners for Mantine `Loader` and removes `@material-ui/core`
   - deletes the dead files and their packages
   - bumps `react-modal`

   It ends when `npm install` and `npm run build` both work.
2. App shell, routing layout and shared components, plus their tests.
3. Admin pages.
4. Author pages.
5. Reviewer pages.
6. Conference Chair pages.
7. Landing, login, home, 404, access-denied and error-boundary pages. This step removes `react-modal`.
8. Remove `reactstrap`, `bootstrap`, `sweetalert2` and unused CSS, then do the final manual pass.

Between steps 1 and 8, reactstrap and Bootstrap stay installed so that pages not yet migrated still work. Bootstrap's global CSS can make migrated pages look slightly off until step 8; that's expected.
