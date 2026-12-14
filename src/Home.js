import React from 'react';
import { Link } from 'react-router-dom';
import { Card, Group, SimpleGrid, Text, ThemeIcon } from '@mantine/core';
import { TbChevronRight } from 'react-icons/tb';
import { PageHeader } from './components/PageHeader';
import { getNavLinks, getRoleLabel } from './components/navLinks';

const Home = () => {
  const username = sessionStorage.getItem('username');
  const role = sessionStorage.getItem('myRole');
  const roleLabel = getRoleLabel(role);
  // Shortcuts to this role's pages (Home itself is left out).
  const links = getNavLinks(role).filter((link) => link.to !== '/home');

  return (
    <>
      <PageHeader title={`Welcome, ${username || ''}`} description={roleLabel ? `Signed in as ${roleLabel}` : undefined} />
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
        {links.map((link) => (
          <Card key={link.to} component={Link} to={link.to} style={{ textDecoration: 'none' }}>
            <Group justify="space-between" wrap="nowrap">
              <Group wrap="nowrap">
                <ThemeIcon size="xl" variant="light">
                  <link.icon size={24} />
                </ThemeIcon>
                <div>
                  <Text fw={600}>{link.label}</Text>
                  <Text size="sm" c="dimmed">
                    Open {link.label}
                  </Text>
                </div>
              </Group>
              <TbChevronRight size={18} />
            </Group>
          </Card>
        ))}
      </SimpleGrid>
    </>
  );
};

export default Home;
