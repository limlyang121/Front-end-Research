import { TbClipboardCheck, TbFileText, TbGavel, TbHome, TbListCheck, TbSend, TbUsers, TbUserShield, TbWorld } from 'react-icons/tb';

export const HOME_LINK = { label: 'Home', to: '/home', icon: TbHome };

// Order matters: it is the sidebar order. Keys are matched with `includes`, like the old navbar.
const ROLE_SECTIONS = [
  {
    key: 'ADMIN',
    label: 'Admin',
    links: [
      { label: 'User Accounts', to: '/admin/users', icon: TbUsers },
      { label: 'User Profiles', to: '/admin/roles', icon: TbUserShield },
    ],
  },
  {
    key: 'AUTHOR',
    label: 'Author',
    links: [
      { label: 'My Papers', to: '/author/papers', icon: TbFileText },
      { label: 'Publication', to: '/author/papers/publish', icon: TbWorld },
    ],
  },
  {
    key: 'REVIEWER',
    label: 'Reviewer',
    links: [
      { label: 'Review Papers', to: '/reviewer/reviews', icon: TbClipboardCheck },
      { label: 'Bid Status', to: '/reviewer/mybids', icon: TbListCheck },
      { label: 'Bid Paper', to: '/reviewer/bid', icon: TbGavel },
    ],
  },
  {
    key: 'CONFERENCE',
    label: 'Conference Chair',
    links: [
      { label: 'Reviewer Bid', to: '/conference/bids', icon: TbGavel },
      { label: 'Publication', to: '/conference/papers/ready', icon: TbSend },
    ],
  },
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
  return getRoleSections(role)
    .map((section) => section.label)
    .join(', ');
}

// The link whose path is the longest prefix of `pathname`, so /author/papers/publish
// highlights "Publication" rather than "My Papers".
export function getActiveLink(pathname, links) {
  const matches = links
    .map((link) => link.to)
    .filter((to) => pathname === to || pathname.startsWith(`${to}/`));
  if (matches.length === 0) return null;
  return matches.reduce((longest, to) => (to.length > longest.length ? to : longest));
}
