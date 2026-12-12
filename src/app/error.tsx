"use client";

import { useEffect } from "react";
import { Button } from "@/shared/components/ui/button";
import { SearchIcon } from "@/shared/components/ui/icons";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-sale-soft text-sale">
        <SearchIcon size={36} />
      </span>
      <h1 className="text-xl font-bold text-ink">مشکلی پیش آمد</h1>
      <p className="max-w-md text-xs leading-6 text-muted">
        در نمایش این صفحه خطایی رخ داد. لطفاً دوباره تلاش کنید یا به صفحه اصلی
        برگردید.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <Button onClick={reset}>تلاش دوباره</Button>
        <a
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-primary/40 px-5 text-sm font-semibold text-primary transition hover:bg-primary-ghost"
        >
          صفحه اصلی
        </a>
      </div>
    </div>
  );
}
