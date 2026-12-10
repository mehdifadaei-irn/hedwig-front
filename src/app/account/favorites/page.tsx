import type { Metadata } from "next";
import Link from "next/link";
import { FavoriteCard } from "@/components/account/favorite-card";
import { AccountPageHeader } from "@/components/account/page-header";
import { HeartIcon } from "@/components/ui/icons";
import { accountService } from "@/lib/account-service";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "لیست‌های من",
};

export default async function AccountFavoritesPage() {
  const favorites = await accountService.getFavorites();

  return (
    <>
      <AccountPageHeader
        title="لیست‌های من"
        description="محصولاتی که برای خرید بعدی ذخیره کرده‌اید."
        actions={
          <Link
            href="/products"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-[11px] font-semibold text-white transition hover:bg-primary-hover"
          >
            مشاهده محصولات
          </Link>
        }
      />

      <div className="mb-3 flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-3">
        <span className="grid size-8 place-items-center rounded-lg bg-sale-soft text-sale">
          <HeartIcon size={16} />
        </span>
        <p className="text-[11px] text-muted">
          {formatNumber(favorites.length)} محصول در لیست علاقه‌مندی‌های شما
        </p>
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((favorite) => (
            <FavoriteCard key={favorite.id} favorite={favorite} />
          ))}
        </div>
      ) : (
        <div className="card-surface flex flex-col items-center gap-3 px-4 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-sale-soft text-sale">
            <HeartIcon size={26} />
          </span>
          <p className="text-sm font-semibold text-ink">
            هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید
          </p>
          <p className="max-w-sm text-[11px] leading-6 text-muted">
            با کلیک روی آیکون قلب در صفحه محصولات، آن را برای خرید بعدی ذخیره
            کنید.
          </p>
          <Link
            href="/products"
            className="mt-1 rounded-lg bg-primary px-4 py-2 text-[11px] font-semibold text-white"
          >
            مشاهده محصولات
          </Link>
        </div>
      )}
    </>
  );
}
