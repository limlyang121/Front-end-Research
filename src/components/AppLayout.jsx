import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Anchor,
  AppShell,
  Avatar,
  Burger,
  Group,
  Menu,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { TbBooks, TbChevronDown, TbLogout, TbUser } from 'react-icons/tb';
import { logout } from '../General/Axios/Axios';
import { ColorSchemeToggle } from './ColorSchemeToggle';
import { confirmAction } from './feedback';
import { getActiveLink, getNavLinks, getRoleLabel, getRoleSections, HOME_LINK } from './navLinks';

function initials(name) {
  return (name || '?').slice(0, 2).toUpperCase();
}

// Header + role-based sidebar around every logged-in page (rendered through <Outlet />).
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
                <ThemeIcon size="lg" radius="md">
                  <TbBooks size={20} />
                </ThemeIcon>
                <Title order={4} fz={{ base: 'md', sm: 'xl' }} style={{ whiteSpace: 'nowrap' }}>
                  Research Conference
                </Title>
              </Group>
            </Anchor>
          </Group>
          <Group gap="xs" wrap="nowrap">
            <ColorSchemeToggle />
            <Menu position="bottom-end" width={200} withinPortal>
              <Menu.Target>
                <UnstyledButton aria-label="User menu">
                  <Group gap={8} wrap="nowrap">
                    <Avatar color="brand" radius="xl" size="sm">
                      {initials(username)}
                    </Avatar>
                    <Text size="sm" fw={500} visibleFrom="xs">
                      {username}
                    </Text>
                    <TbChevronDown size={14} />
                  </Group>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>{getRoleLabel(role) || 'Signed in'}</Menu.Label>
                <Menu.Item component={Link} to="/profile" leftSection={<TbUser size={16} />}>
                  Profile
                </Menu.Item>
                <Menu.Item color="red" leftSection={<TbLogout size={16} />} onClick={handleLogout}>
                  Log out
                </Menu.Item>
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
              <Text size="xs" fw={700} c="dimmed" tt="uppercase" px="sm" mb={4}>
                {section.label}
              </Text>
              {section.links.map(renderLink)}
            </Stack>
          ))}
        </AppShell.Section>
        <AppShell.Section pt="md">
          <Text size="xs" c="dimmed">
            Created by{' '}
            <Anchor href="mailto:limlyang121@outlook.com" size="xs">
              Edy Kelvianto
            </Anchor>
          </Text>
          <Text size="xs" c="dimmed">
            Contact: +6592777067 / +6285356231234
          </Text>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
