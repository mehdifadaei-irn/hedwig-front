"use client";

import { useState } from "react";
import { CheckCircleIcon, SendIcon } from "@/shared/components/ui/icons";

export function NewsletterForm() {
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = phone.replace(/\s/g, "");
    if (!/^09\d{9}$/.test(value)) {
      setStatus("error");
      return;
    }
    setStatus("success");
    setPhone("");
  }

  return (
    <form onSubmit={onSubmit} className="mt-3" noValidate>
      <label htmlFor="newsletter-phone" className="sr-only">
        شماره موبایل
      </label>
      <div className="flex items-center gap-2">
        <input
          id="newsletter-phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          dir="ltr"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          placeholder="شماره موبایل را وارد کنید"
          className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 text-center text-sm text-ink outline-none transition placeholder:text-subtle focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          aria-invalid={status === "error"}
          aria-describedby="newsletter-message"
        />
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white transition hover:bg-primary-hover"
        >
          <SendIcon size={15} />
          ثبت شماره
        </button>
      </div>
      <p
        id="newsletter-message"
        aria-live="polite"
        className="mt-2 min-h-4 text-[11px]"
      >
        {status === "error" ? (
          <span className="text-sale">شماره موبایل معتبر نیست.</span>
        ) : null}
        {status === "success" ? (
          <span className="inline-flex items-center gap-1 text-success">
            <CheckCircleIcon size={14} />
            شماره شما ثبت شد. ممنون!
          </span>
        ) : null}
      </p>
    </form>
  );
}
