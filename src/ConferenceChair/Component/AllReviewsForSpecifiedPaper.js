import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Group, Paper, Rating, Stack, Text } from '@mantine/core';
import { TbCheck, TbX } from 'react-icons/tb';
import { acceptPaperToPublishAPI, rejectPaperToPublishAPI } from '../Axios';
import { EmptyState } from '../../components/EmptyState';
import { confirmAction, notifySuccess } from '../../components/feedback';

export default function AllReviewsForSpecifiedPaper({ reviewList, paperID, status }) {
  const navigate = useNavigate();

  const decide = (action) =>
    confirmAction({
      title: action === 'Accept' ? 'Publish this paper?' : 'Reject this paper?',
      message: 'This is final: once decided, the reviews can no longer be edited.',
      confirmLabel: action === 'Accept' ? 'Publish' : 'Reject',
      color: action === 'Accept' ? 'green' : 'red',
      onConfirm: async () => {
        const response = action === 'Accept' ? await acceptPaperToPublishAPI(paperID) : await rejectPaperToPublishAPI(paperID);
        notifySuccess(response);
        navigate('/home');
      },
    });

  if (status === 'Unknown') return null;
  if (!Array.isArray(reviewList) || reviewList.length === 0) return <EmptyState message="No reviews yet" />;

  const sum = reviewList.reduce((total, review) => total + Number(review.rate), 0);
  const ave = (sum / reviewList.length).toFixed(2);
  const fullName = (reviewer) => reviewer.userdetails.firstName + ' ' + reviewer.userdetails.lastName;

  return (
    <Stack gap="md" maw={900}>
      <Paper withBorder radius="md" p="md">
        <Group justify="space-between">
          <Group gap="sm">
            <Text fw={600}>Average rating</Text>
            <Rating value={Number(ave)} fractions={4} readOnly />
            <Text c="dimmed">{ave} / 5</Text>
          </Group>
          {status === 'Ready' && (
            <Group gap="sm">
              <Button color="green" leftSection={<TbCheck size={16} />} onClick={() => decide('Accept')}>
                Accept
              </Button>
              <Button color="red" variant="light" leftSection={<TbX size={16} />} onClick={() => decide('Reject')}>
                Reject
              </Button>
            </Group>
          )}
        </Group>
      </Paper>
      {reviewList.map((review) => (
        <Card key={review.reviewID}>
          <Group justify="space-between" wrap="nowrap">
            <Text fw={600}>{fullName(review.bid.reviewer)}</Text>
            <Rating value={Number(review.rate)} readOnly />
          </Group>
          <Text mt="sm" style={{ whiteSpace: 'pre-wrap' }}>
            {review.comment}
          </Text>
        </Card>
      ))}
    </Stack>
  );
}
