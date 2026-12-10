import type { Metadata } from "next";
import { ReviewsManager } from "@/components/admin/reviews-manager";
import { adminReviews } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "مدیریت نظرات",
};

export default function AdminReviewsPage() {
  return <ReviewsManager reviews={adminReviews} />;
}
