import * as React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Group, Input, Paper, Rating, Stack, Textarea } from '@mantine/core';
import { getOneReviewsAPI, SubmitReviewAPI, UpdateReviewAPI } from './Axios';
import { displayErrorMessage } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { notifySuccess } from '../components/feedback';

const reviewsForm = {
  reviewID: '',
  bid: { bidID: '' },
  rate: 1,
  comment: '',
  review_date: '',
};

function ReviewerReviewForm() {
  const { id, status } = useParams();
  const isNew = status === 'new';
  const [reviews, setReviews] = React.useState(reviewsForm);
  const [loading, setLoading] = React.useState(true);
  const [buttonLoading, setButtonLoading] = React.useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setReviews(await getOneReviewsAPI(id));
      } catch (error) {
        displayErrorMessage(error, navigate, -1);
      } finally {
        setLoading(false);
      }
    };

    if (isNew) {
      setReviews((prev) => ({ ...prev, bid: { ...prev.bid, bidID: id } }));
      setLoading(false);
    } else {
      fetchData();
    }
  }, [id, isNew, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setReviews((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setButtonLoading(true);
    try {
      const response = isNew ? await SubmitReviewAPI(reviews) : await UpdateReviewAPI(reviews);
      notifySuccess(response);
      navigate('/reviewer/reviews');
    } catch (error) {
      displayErrorMessage(error, navigate, null);
    } finally {
      setButtonLoading(false);
    }
  };

  if (loading) return <LoadingState variant="page" />;

  return (
    <>
      <PageHeader title={isNew ? 'Add Review' : 'Edit Review'} description="Rate the paper from 1 to 5 stars and explain your rating." />
      <Paper withBorder radius="md" p="xl" maw={720}>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <Input.Wrapper label="Rating" required>
              <Rating
                mt={6}
                size="lg"
                value={Number(reviews.rate)}
                onChange={(value) => {
                  if (value >= 1) setReviews((prev) => ({ ...prev, rate: value }));
                }}
              />
            </Input.Wrapper>
            <Textarea label="Comment" name="comment" value={reviews.comment || ''} onChange={handleChange} autosize minRows={6} />
            <Group justify="flex-end" mt="sm">
              <Button variant="default" onClick={() => navigate('/reviewer/reviews')}>
                Cancel
              </Button>
              <Button type="submit" loading={buttonLoading}>
                Submit review
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </>
  );
}

export default ReviewerReviewForm;
