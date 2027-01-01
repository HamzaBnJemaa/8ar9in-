"use client";

import Link from "next/link";
import { Logo } from "@/components/atoms/Logo";
import { LanguageSwitcher, useLanguage } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="grid min-h-screen place-items-center bg-storm-gradient px-6 text-center">
      <div>
        <div className="mb-6 flex justify-end"><LanguageSwitcher /></div>
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <h1 className="mb-2 font-display text-2xl font-bold text-white">{t("notFoundTitle")}</h1>
        <p className="mb-6 font-body text-sm text-storm-mist">
          {t("notFoundDescription")}
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-electric px-5 py-2.5 font-body text-sm font-semibold text-storm-deep"
        >
          {t("backToDashboard")}
        </Link>
      </div>
    </div>
  );
}
