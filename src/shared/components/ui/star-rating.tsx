import { formatRating } from "@/shared/lib/format";
import { StarIcon } from "./icons";

const starKeys = [0, 1, 2, 3, 4] as const;

type StarRatingProps = {
  rating: number;
  reviewCount?: number;
  size?: number;
  className?: string;
};

export function StarRating({
  rating,
  reviewCount,
  size = 14,
  className = "",
}: StarRatingProps) {
  const percent = Math.max(0, Math.min(100, (rating / 5) * 100));

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <div
        className="relative inline-flex"
        role="img"
        aria-label={`${formatRating(rating)} از ۵`}
      >
        <div className="flex text-line">
          {starKeys.map((star) => (
            <StarIcon key={star} size={size} filled />
          ))}
        </div>
        <div
          className="absolute inset-y-0 start-0 flex overflow-hidden text-accent"
          style={{ width: `${percent}%` }}
          aria-hidden="true"
        >
          {starKeys.map((star) => (
            <StarIcon key={star} size={size} filled />
          ))}
        </div>
      </div>
      <span className="text-xs font-semibold text-ink">
        {formatRating(rating)}
      </span>
      {reviewCount !== undefined ? (
        <span className="text-[11px] text-subtle">
          ({formatRating(reviewCount)})
        </span>
      ) : null}
    </div>
  );
}
