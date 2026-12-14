import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import { TbStar } from 'react-icons/tb';
import { getPaperByID } from './Axios';
import { dateFormat, displayErrorMessage } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { DetailItem } from '../components/DetailItem';
import { StatusBadge } from '../components/StatusBadge';

function PaperRead() {
  const [myPaper, setPaper] = React.useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setPaper(await getPaperByID(id));
      } catch (error) {
        displayErrorMessage(error, navigate, '/author/papers');
      }
    };
    fetchData();
  }, [navigate, id]);

  if (!myPaper) return <LoadingState variant="page" />;
  const info = myPaper.paperInfo;

  return (
    <>
      <PageHeader
        title={info.title}
        description="Paper details"
        actions={
          <Button variant="light" leftSection={<TbStar size={16} />} component={Link} to={`/author/papers/${myPaper.paperID}/review`}>
            View reviews
          </Button>
        }
      />
      <Paper withBorder radius="md" p="xl" maw={900}>
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
          <DetailItem label="Status">
            <StatusBadge status={myPaper.status} />
          </DetailItem>
          <DetailItem label="Filename">{info.filename}</DetailItem>
          <DetailItem label="Uploaded">{dateFormat(info.upload)}</DetailItem>
        </SimpleGrid>
        <Stack gap={2} mt="xl">
          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
            Description
          </Text>
          <Text style={{ whiteSpace: 'pre-wrap' }}>{info.description || '—'}</Text>
        </Stack>
      </Paper>
    </>
  );
}

export default PaperRead;
