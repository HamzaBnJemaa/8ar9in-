import Image from "next/image";
import { useLanguage } from "@/lib/i18n";

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const { locale } = useLanguage();
  const textSize =
    size === "lg"
      ? "text-[1.65rem] min-[380px]:text-[2rem] sm:text-5xl"
      : size === "sm"
        ? "text-xl sm:text-2xl"
        : "text-2xl sm:text-[2.1rem]";
  const markSize =
    size === "lg"
      ? "h-9 w-7 min-[380px]:h-10 min-[380px]:w-8 sm:h-14 sm:w-11"
      : size === "sm"
        ? "h-8 w-6 sm:h-9 sm:w-7"
        : "h-10 w-8 sm:h-11 sm:w-9";
  return (
    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
      <Image
        src="/8ar9in.png"
        alt=""
        aria-hidden="true"
        width={1121}
        height={1403}
        unoptimized
        className={`shrink-0 object-contain ${markSize}`}
      />
      <span className={`font-display font-black leading-none tracking-tight text-white ${textSize}`}>
        {locale === "ar" ? "غارقين؟" : "8ar9in?"}
      </span>
    </div>
  );
}
