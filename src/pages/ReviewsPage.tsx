import { useState } from 'react';
import { ArrowRight, Star, ThumbsUp } from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { WriteReviewModal } from '../components/WriteReviewModal';
import { useSiteContent } from '../context/SiteContentContext';

export function ReviewsPage() {
  const { content } = useSiteContent();
  const reviewsList = content.reviews;
  const [showAll, setShowAll] = useState(false);
  const [writeReviewOpen, setWriteReviewOpen] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  const visibleReviews = showAll ? reviewsList : reviewsList.slice(0, 4);

  const avgRating =
    reviewsList.length > 0
      ? (
          reviewsList.reduce((sum, r) => sum + (r.rating || 5), 0) /
          reviewsList.length
        ).toFixed(1)
      : '5.0';

  const breakdown = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviewsList.filter(
      (r) => Math.round(r.rating || 5) === stars
    ).length;
    const percent =
      reviewsList.length > 0 ? Math.round((count / reviewsList.length) * 100) : 0;
    return { stars, percent };
  });

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="bg-white">
      <PageBanner
        title="Customer Reviews"
        subtitle="What Our Clients Say"
        image={content.hero.image}
        imageAlt={`Large format printing machine at ${content.brand.name}`}
      />

      <section className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Rating Summary Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-8 items-center">
          <div className="sm:col-span-5 text-center sm:border-r sm:border-slate-100 sm:pr-6">
            <p className="font-display font-extrabold text-[56px] leading-none text-[#0f172a] tabular-nums">
              {avgRating}
            </p>
            <div className="mt-3 flex items-center justify-center gap-1">
              {[0, 1, 2, 3, 4].map((idx) => (
                <Star
                  key={idx}
                  className={`w-6 h-6 ${
                    idx < Math.round(Number(avgRating))
                      ? 'text-[#f5a623] fill-[#f5a623]'
                      : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
            <p className="mt-2.5 text-[15px] font-semibold text-[#0a2351] tabular-nums">
              {reviewsList.length}{' '}
              {reviewsList.length === 1 ? 'Review' : 'Reviews'}
            </p>
            <button
              type="button"
              onClick={() => setWriteReviewOpen(true)}
              className="mt-4 inline-flex items-center justify-center bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-5 py-2.5 rounded-full cursor-pointer transition-colors shadow-sm"
            >
              Write a Review
            </button>
          </div>

          <div className="sm:col-span-7 space-y-2.5">
            {breakdown.map((row) => (
              <div key={row.stars} className="flex items-center gap-3 text-[14px]">
                <span className="flex items-center gap-1 font-semibold text-[#0a2351] w-9 shrink-0 tabular-nums">
                  {row.stars}
                  <Star className="w-3.5 h-3.5 text-[#0e5bd8] fill-[#0e5bd8]" />
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#f5a623] transition-all duration-300"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
                <span className="w-11 text-right text-slate-600 font-medium tabular-nums shrink-0">
                  {row.percent}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Review Cards Grid */}
        {visibleReviews.length === 0 ? (
          <div className="mt-8 bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-10 text-center">
            <p className="font-display font-bold text-[18px] text-[#0a2351]">
              No reviews yet
            </p>
            <p className="mt-1 text-[14px] text-slate-600">
              Be the first customer to share feedback about our printing services.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleReviews.map((review) => {
              const isLiked = !!likedIds[review.id];
              const likeCount = review.likes + (isLiked ? 1 : 0);
              return (
                <article
                  key={review.id}
                  className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-200 bg-[#eef5ff] flex items-center justify-center shrink-0">
                      {review.avatar ? (
                        <img
                          src={review.avatar}
                          alt={review.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-display font-bold text-[15px] text-[#0e5bd8]">
                          {review.initials}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-[16px] text-[#0a2351] leading-snug">
                        {review.name}
                      </h3>
                      <p className="text-[12.5px] text-slate-500">{review.meta}</p>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center gap-2 text-[13px] text-slate-500">
                    <span className="flex items-center gap-0.5">
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <Star
                          key={idx}
                          className={`w-4 h-4 ${
                            idx < (review.rating || 5)
                              ? 'text-[#f5a623] fill-[#f5a623]'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </span>
                    <span>{review.timeAgo}</span>
                    {review.isNew && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#0a2351]">New</span>
                      </>
                    )}
                  </div>

                  <p className="mt-3 text-[14.5px] leading-relaxed text-[#1e293b] flex-1">
                    {review.text}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => toggleLike(review.id)}
                      className={`inline-flex items-center gap-1.5 text-[13.5px] font-semibold cursor-pointer transition-colors ${
                        isLiked
                          ? 'text-[#0e5bd8]'
                          : 'text-slate-600 hover:text-[#0e5bd8]'
                      }`}
                    >
                      <ThumbsUp
                        className={`w-4 h-4 ${isLiked ? 'fill-[#0e5bd8]' : ''}`}
                      />
                      <span>Like</span>
                      {isLiked && <span className="tabular-nums">({likeCount})</span>}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* More Reviews CTA */}
        {reviewsList.length > 4 && (
          <div className="mt-9 text-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-2 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[15px] px-7 py-3 rounded-full cursor-pointer transition-colors duration-150 shadow-sm"
            >
              {showAll ? 'Show Less' : 'More Reviews'}
              <ArrowRight
                className={`w-4 h-4 transition-transform duration-200 ${
                  showAll ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        )}
      </section>

      <WriteReviewModal
        open={writeReviewOpen}
        onClose={() => setWriteReviewOpen(false)}
      />
    </div>
  );
}
