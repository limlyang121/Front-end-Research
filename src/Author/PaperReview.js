import * as React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Group, Paper, Rating, Stack, Text } from '@mantine/core';
import { getPaperReviewsAPI } from './Axios';
import { displayErrorMessage } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

function PaperReview() {
  const [loading, setLoading] = React.useState(true);
  const [paperReview, setPaperReviews] = React.useState([]);
  const { id } = useParams();
  const navigate = useNavigate();

  React.useEffect(() => {
    const fetchReview = async () => {
      try {
        setPaperReviews(await getPaperReviewsAPI(id));
      } catch (error) {
        displayErrorMessage(error, navigate, -1);
      } finally {
        setLoading(false);
      }
    };
    setLoading(true);
    fetchReview();
  }, [id, navigate]);

  const getFullName = (review) =>
    review.bid.reviewer.userdetails.firstName + ' ' + review.bid.reviewer.userdetails.lastName;

  const average = paperReview.length ? paperReview.reduce((sum, r) => sum + Number(r.rate), 0) / paperReview.length : 0;

  return (
    <>
      <PageHeader title="Paper Reviews" description="What the reviewers said about your paper." />
      {loading ? (
        <LoadingState variant="page" />
      ) : paperReview.length === 0 ? (
        <EmptyState message="No reviews yet" />
      ) : (
        <Stack gap="md" maw={900}>
          <Paper withBorder radius="md" p="md">
            <Group gap="sm">
              <Text fw={600}>Average rating</Text>
              <Rating value={average} fractions={4} readOnly />
              <Text c="dimmed">{average.toFixed(2)} / 5</Text>
            </Group>
          </Paper>
          {paperReview.map((review, index) => (
            <Card key={review.reviewID ?? index}>
              <Group justify="space-between" wrap="nowrap">
                <Text fw={600}>
                  Review {index + 1} · {getFullName(review)}
                </Text>
                <Rating value={Number(review.rate)} readOnly />
              </Group>
              <Text mt="sm" style={{ whiteSpace: 'pre-wrap' }}>
                {review.comment}
              </Text>
            </Card>
          ))}
        </Stack>
      )}
    </>
  );
}

export default PaperReview;
