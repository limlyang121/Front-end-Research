import React from 'react';
import { Link } from 'react-router-dom';
import {
  ActionIcon,
  Alert,
  Anchor,
  Box,
  Button,
  Card,
  Code,
  Container,
  CopyButton,
  Divider,
  Group,
  List,
  SimpleGrid,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Timeline,
  Title,
  Tooltip,
} from '@mantine/core';
import {
  TbBooks,
  TbBrandGithub,
  TbBrandLinkedin,
  TbCalendar,
  TbCheck,
  TbCopy,
  TbInfoCircle,
  TbKey,
  TbLogin,
  TbRocket,
  TbRoute,
  TbSparkles,
  TbUsers,
} from 'react-icons/tb';
import { ColorSchemeToggle } from '../components/ColorSchemeToggle';
import {
  changeLog,
  codeLinks,
  DEMO_PASSWORD,
  demoAccountNotes,
  demoAccounts,
  howItWorks,
  howItWorksNotes,
  nextUpdate,
  profileLinks,
} from './Text Content/LandingText';

const ICON_FOR = { LinkedIn: TbBrandLinkedin, GitHub: TbBrandGithub };

const CopyValue = ({ value }) => (
  <CopyButton value={value} timeout={1500}>
    {({ copied, copy }) => (
      <Tooltip label={copied ? 'Copied' : 'Copy'} withArrow>
        <ActionIcon variant="subtle" color={copied ? 'teal' : 'gray'} onClick={copy} aria-label={`Copy ${value}`}>
          {copied ? <TbCheck size={16} /> : <TbCopy size={16} />}
        </ActionIcon>
      </Tooltip>
    )}
  </CopyButton>
);

const SectionTitle = ({ icon: Icon, children }) => (
  <Group gap="sm" mb="md">
    {Icon && (
      <ThemeIcon variant="light" size="lg">
        <Icon size={20} />
      </ThemeIcon>
    )}
    <Title order={3}>{children}</Title>
  </Group>
);

const LandingPage = () => (
  <Box pb="xl">
    <Container size="lg" py="md">
      <Group justify="space-between" wrap="nowrap">
        <Group gap="xs" wrap="nowrap">
          <ThemeIcon size="lg" radius="md">
            <TbBooks size={20} />
          </ThemeIcon>
          <Text fw={700} fz={{ base: 'md', sm: 'lg' }} style={{ whiteSpace: 'nowrap' }}>
            Research Conference
          </Text>
        </Group>
        <Group gap="xs" wrap="nowrap">
          <ColorSchemeToggle />
          <Button variant="default" leftSection={<TbLogin size={16} />} component={Link} to="/login">
            Log in
          </Button>
        </Group>
      </Group>
    </Container>

    <Container size="lg">
      <Stack gap="xl">
        <Stack gap="md" py={{ base: 'xl', md: 60 }} maw={760}>
          <Title order={1} fz={{ base: 36, sm: 52 }} lh={1.1}>
            Research Conference
          </Title>
          <Text size="xl" c="dimmed">
            A paper submission, bidding and review system — authors submit, reviewers bid and review, the conference chair
            decides.
          </Text>
          <Group mt="sm">
            <Button size="lg" leftSection={<TbRocket size={20} />} component={Link} to="/login">
              Try the demo
            </Button>
            {codeLinks.map((link) => (
              <Button
                key={link.name}
                size="lg"
                variant="default"
                leftSection={<TbBrandGithub size={20} />}
                component="a"
                href={link.url}
                target="_blank"
                rel="noreferrer noopener"
              >
                {link.name}
              </Button>
            ))}
          </Group>
        </Stack>

        <Card>
          <SectionTitle icon={TbUsers}>Demo accounts</SectionTitle>
          <Group gap="xs" mb="sm">
            <TbKey size={16} />
            <Text size="sm">Password for every account:</Text>
            <Group gap={4} wrap="nowrap">
              <Code fz="sm">{DEMO_PASSWORD}</Code>
              <CopyValue value={DEMO_PASSWORD} />
            </Group>
          </Group>
          <Table verticalSpacing="sm" withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Username</Table.Th>
                <Table.Th>Role</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {demoAccounts.map((account) => (
                <Table.Tr key={account.username}>
                  <Table.Td>
                    <Group gap={4} wrap="nowrap">
                      <Code fz="sm">{account.username}</Code>
                      <CopyValue value={account.username} />
                    </Group>
                  </Table.Td>
                  <Table.Td>{account.role}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          <Text fw={600} mt="md" mb={4}>
            Note
          </Text>
          <List type="ordered" spacing={4} size="sm">
            {demoAccountNotes.map((note) => (
              <List.Item key={note}>{note}</List.Item>
            ))}
          </List>
        </Card>

        <Card>
          <SectionTitle icon={TbRoute}>How it works</SectionTitle>
          <Timeline active={howItWorks.length} bulletSize={24} lineWidth={2}>
            {howItWorks.map((step, i) => (
              <Timeline.Item key={step} title={`Step ${i + 1}`}>
                <Text c="dimmed" size="sm">
                  {step}
                </Text>
              </Timeline.Item>
            ))}
          </Timeline>
          <Alert variant="light" icon={<TbInfoCircle />} title="Notes" mt="lg">
            <List type="ordered" spacing={4} size="sm">
              {howItWorksNotes.map((note) => (
                <List.Item key={note}>{note}</List.Item>
              ))}
            </List>
          </Alert>
        </Card>

        <SimpleGrid cols={{ base: 1, md: 2 }}>
          <Card>
            <SectionTitle icon={TbSparkles}>What's new</SectionTitle>
            <List spacing="xs" size="sm">
              {changeLog.map((item) => (
                <List.Item key={item}>{item}</List.Item>
              ))}
            </List>
          </Card>
          <Card>
            <SectionTitle icon={TbCalendar}>Coming next</SectionTitle>
            <List type="ordered" spacing="xs" size="sm">
              {nextUpdate.map((item) => (
                <List.Item key={item}>{item}</List.Item>
              ))}
            </List>
          </Card>
        </SimpleGrid>

        <Divider />
        <Group justify="space-between" align="flex-start">
          <Stack gap={2}>
            <Text size="sm" c="dimmed">
              Created by{' '}
              <Anchor href="mailto:limlyang121@outlook.com" size="sm">
                Edy Kelvianto
              </Anchor>
            </Text>
            <Text size="sm" c="dimmed">
              Contact: +6592777067 / +6285356231234
            </Text>
          </Stack>
          <Group gap="xs">
            {profileLinks.map((link) => {
              const Icon = ICON_FOR[link.name] || TbBrandGithub;
              return (
                <Tooltip key={link.name} label={link.name}>
                  <ActionIcon
                    variant="default"
                    size="lg"
                    component="a"
                    href={link.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={link.name}
                  >
                    <Icon size={18} />
                  </ActionIcon>
                </Tooltip>
              );
            })}
          </Group>
        </Group>
      </Stack>
    </Container>
  </Box>
);

export default LandingPage;
