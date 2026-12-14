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
