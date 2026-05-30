import * as React from 'react';
import { useState, useContext } from 'react';
import { Caption1, Body1 } from '@fluentui/react-components';
import styles from './feedbackForm.module.scss';
import { SPFxContext } from '../../context/SPFxContext';

interface IFeedbackFormProps {
  page: string;
}

const FeedbackForm: React.FC<IFeedbackFormProps> = ({ page }) => {
  const context = useContext(SPFxContext);

  const [rating, setRating] = useState<number>(0);
  const [hovered, setHovered] = useState<number>(0);
  const [message, setMessage] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    try {
      const dataverseUrl = (window as any).__TeachTubeConfig?.dataverseUrl ||
        localStorage.getItem('dataverseUrl') || '';
      const provider = await context.aadTokenProviderFactory.getTokenProvider();
      const token = await provider.getToken(dataverseUrl);
      const body = {
        tt_comment: message,
        tt_rating: rating,
        tt_submittedby: context?.pageContext?.user?.email || 'anonymous',
        tt_submittedon: new Date().toISOString()
      };
      const response = await fetch(`${dataverseUrl}/api/data/v9.2/tt_feedbackitems`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'OData-Version': '4.0',
          'OData-MaxVersion': '4.0',
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        throw new Error(`POST failed: ${response.status}`);
      }
      setSubmitted(true);
    } catch (err) {
      console.error('Feedback submission failed:', err);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className={styles.feedbackWrapper}>
        <div className={styles.submitted}>
          <span className={styles.checkmark}>✓</span>
          <Body1 style={{ color: '#FFFFFF' }}>Thanks for your feedback!</Body1>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.feedbackWrapper}>
      <Caption1 className={styles.feedbackLabel}>WAS THIS HELPFUL?</Caption1>
      <div className={styles.stars}>
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            className={`${styles.star} ${star <= (hovered || rating) ? styles.starActive : ''}`}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
          >
            ★
          </button>
        ))}
      </div>
      {rating > 0 && rating <= 3 && (
        <textarea
          className={styles.message}
          placeholder="What could be improved?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={2}
        />
      )}
      {rating > 0 && (
        <button
          className={styles.submitBtn}
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      )}
    </div>
  );
};

export default FeedbackForm;