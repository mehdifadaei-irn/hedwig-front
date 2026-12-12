"use client";

import { useEffect, useState } from "react";
import { toPersianDigits } from "@/shared/lib/format";

type Remaining = {
  hours: string;
  minutes: string;
  seconds: string;
};

function getRemaining(): Remaining {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const diff = Math.max(0, end.getTime() - now.getTime());

  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  return {
    hours: toPersianDigits(String(hours).padStart(2, "0")),
    minutes: toPersianDigits(String(minutes).padStart(2, "0")),
    seconds: toPersianDigits(String(seconds).padStart(2, "0")),
  };
}

export function Countdown() {
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    setRemaining(getRemaining());
    const timer = setInterval(() => setRemaining(getRemaining()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full">
      <p className="mb-1.5 text-[10px] text-white/65">تا پایان پیشنهاد</p>
      <div
        role="timer"
        className="flex items-center justify-center gap-1 text-sm font-bold text-white"
        aria-label="زمان باقی‌مانده تا پایان پیشنهاد"
      >
        <span className="rounded-md bg-white/10 px-2 py-1 tabular-nums">
          {remaining?.hours ?? "--"}
        </span>
        <span className="text-white/50">:</span>
        <span className="rounded-md bg-white/10 px-2 py-1 tabular-nums">
          {remaining?.minutes ?? "--"}
        </span>
        <span className="text-white/50">:</span>
        <span className="rounded-md bg-white/10 px-2 py-1 tabular-nums">
          {remaining?.seconds ?? "--"}
        </span>
      </div>
    </div>
  );
}
