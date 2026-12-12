import type { Metadata } from "next";
import { adminReviews } from "@/features/admin";
import { ReviewsManager } from "@/features/admin/client";

export const metadata: Metadata = {
  title: "مدیریت نظرات",
};

export default function AdminReviewsPage() {
  return <ReviewsManager reviews={adminReviews} />;
}
