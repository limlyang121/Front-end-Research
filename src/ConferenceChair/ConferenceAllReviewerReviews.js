import * as React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchAllReviewsByPaperIDAPI } from './Axios';
import AllReviewsForSpecifiedPaper from './Component/AllReviewsForSpecifiedPaper';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { notifyError } from '../components/feedback';

const VALID_STATUSES = ['Ready', 'Complete'];

function ConferenceAllReviewerReviews() {
  const navigate = useNavigate();
  const [paperList, setPapersList] = React.useState([]);
  const { id, status } = useParams();
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Only "Ready" and "Complete" are valid, so a hand-edited URL can't fetch other data.
    if (!VALID_STATUSES.includes(status)) {
      notifyError('Invalid page address');
      navigate(-1);
      return;
    }
    const fetchAllReviewsByPaperID = async () => {
      setPapersList(await fetchAllReviewsByPaperIDAPI(parseInt(id)));
      setLoading(false);
    };
    setLoading(true);
    fetchAllReviewsByPaperID();
  }, [id, status, navigate]);

  return (
    <>
      <PageHeader
        title="Paper Reviews"
        description={status === 'Ready' ? 'Read the reviews, then accept or reject the paper.' : 'Reviews for a paper that has been decided.'}
      />
      {loading ? (
        <LoadingState variant="page" />
      ) : (
        <AllReviewsForSpecifiedPaper reviewList={paperList} paperID={id} status={VALID_STATUSES.includes(status) ? status : 'Unknown'} />
      )}
    </>
  );
}

export default ConferenceAllReviewerReviews;
