import { Eye, MessageSquareQuote, X } from 'lucide-react';
import { useState } from 'react';
import { CLIENT_REVIEWS } from '../data/products';
import { ClientReview } from '../types/store';

export function ClientReviewsSection() {
  const [activeScreenshot, setActiveScreenshot] = useState<ClientReview | null>(null);

  return (
    <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl pb-8 border-b border-slate-200">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#96721F]">
            Client Feedback
          </p>
          <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#0B1733] text-balance">
            Words from Our Clients
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Direct messages shared by clients after receiving their Bella Bespoke pairs and
            packaging.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {CLIENT_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="flex flex-col sm:flex-row bg-[#F7F9FC] border border-slate-200 rounded-lg overflow-hidden"
            >
              {/* Authentic WhatsApp Screenshot Preview */}
              <button
                type="button"
                onClick={() => setActiveScreenshot(review)}
                aria-label={`View full ${review.sourceLabel} screenshot`}
                className="relative sm:w-48 aspect-[4/3] sm:aspect-auto shrink-0 bg-[#07132E] overflow-hidden group cursor-pointer"
              >
                <img
                  src={review.screenshotUrl}
                  alt={review.screenshotAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#07132E]/85 text-white text-[11px] font-medium">
                  <Eye className="h-3 w-3 text-[#D8B458]" aria-hidden="true" />
                  <span>View Screenshot</span>
                </span>
              </button>

              {/* Verbatim Client Quote */}
              <div className="flex-1 p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#102E70]">
                      <MessageSquareQuote className="h-3.5 w-3.5 text-[#96721F]" aria-hidden="true" />
                      <span>{review.sourceLabel}</span>
                    </span>
                    <span className="tabular-nums">{review.timestamp}</span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {review.messages.map((line, index) => (
                      <blockquote
                        key={index}
                        className="text-[15px] leading-relaxed text-[#0B1733] font-medium"
                      >
                        &ldquo;{line}&rdquo;
                      </blockquote>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                  <span>Unedited WhatsApp message</span>
                  <button
                    type="button"
                    onClick={() => setActiveScreenshot(review)}
                    className="text-[#102E70] hover:text-[#96721F] font-medium cursor-pointer"
                  >
                    Open Original
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Lightbox Modal for Full Screenshot Reading on Mobile & Desktop */}
      {activeScreenshot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07132E]/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Client WhatsApp review screenshot"
        >
          <div
            className="absolute inset-0"
            onClick={() => setActiveScreenshot(null)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-md bg-white rounded-lg overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0B1733]">
                {activeScreenshot.sourceLabel} · {activeScreenshot.timestamp}
              </span>
              <button
                type="button"
                onClick={() => setActiveScreenshot(null)}
                aria-label="Close screenshot preview"
                className="h-8 w-8 inline-flex items-center justify-center rounded text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-[#0B1D47] max-h-[75vh] overflow-y-auto">
              <img
                src={activeScreenshot.screenshotUrl}
                alt={activeScreenshot.screenshotAlt}
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
