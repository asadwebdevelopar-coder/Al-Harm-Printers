import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Star, X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

interface WriteReviewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted?: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export function WriteReviewModal({
  open,
  onClose,
  onSubmitted,
}: WriteReviewModalProps) {
  const { submitReview } = useSiteContent();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSubmitted(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const displayRating = hoverRating || rating;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanText = text.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (cleanText.length < 5) {
      setError('Please write a short review (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitReview({
        name: cleanName,
        rating,
        text: cleanText,
      });
      setSubmitted(true);
      setName('');
      setRating(5);
      setText('');
      onSubmitted?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit your review. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#06183a]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-review-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#06285c] text-white px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2
              id="write-review-title"
              className="font-display font-bold text-[19px] leading-tight"
            >
              Write a Customer Review
            </h2>
            <p className="text-[12.5px] text-blue-200 mt-0.5">
              Share your experience with Al Harm Printers
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review form"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#ecfdf5] text-[#059669] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-[20px] text-[#0a2351]">
                Thank you for your review!
              </h3>
              <p className="text-[14px] text-slate-600 leading-relaxed">
                Your feedback is now live in our Customer Reviews section.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 inline-flex items-center justify-center bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14px] px-6 py-2.5 rounded-full cursor-pointer transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="text-[13px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                  {error}
                </p>
              )}

              <div>
                <label className="block text-[13px] font-semibold text-[#0a2351] mb-2">
                  Your Rating
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const active = starValue <= displayRating;
                      return (
                        <button
                          key={starValue}
                          type="button"
                          onClick={() => setRating(starValue)}
                          onMouseEnter={() => setHoverRating(starValue)}
                          onMouseLeave={() => setHoverRating(0)}
                          aria-label={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
                          className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-7 h-7 ${
                              active
                                ? 'text-[#f5a623] fill-[#f5a623]'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[13px] font-semibold text-slate-600 ml-1">
                    {RATING_LABELS[displayRating]}
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-name"
                  className="block text-[13px] font-semibold text-[#0a2351] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="review-name"
                  type="text"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ali Raza"
                  required
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-[14px] text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#0e5bd8] focus:ring-3 focus:ring-[#0e5bd8]/15"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="review-text"
                    className="block text-[13px] font-semibold text-[#0a2351]"
                  >
                    Your Review
                  </label>
                  <span className="text-[11.5px] text-slate-400 tabular-nums">
                    {text.length}/800
                  </span>
                </div>
                <textarea
                  id="review-text"
                  rows={4}
                  maxLength={800}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Tell others about the print quality, service, and delivery..."
                  required
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-[14px] text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#0e5bd8] focus:ring-3 focus:ring-[#0e5bd8]/15 resize-none"
                />
              </div>

              <div className="pt-1 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full text-[13.5px] font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-[#0e5bd8] hover:bg-[#0a4ab3] disabled:opacity-60 text-white text-[13.5px] font-semibold cursor-pointer transition-colors shadow-sm"
                >
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
