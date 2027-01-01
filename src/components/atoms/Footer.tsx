import Image from "next/image";

export function Footer() {
  return (
    <footer className="mx-auto flex max-w-5xl flex-col items-center gap-2.5 px-5 pb-7 pt-10 text-center font-body text-[11px] text-storm-fog">
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-storm-fog">
        Powered by
      </span>
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
        <div className="inline-flex items-center gap-2">
          <Image src="/jci.png" alt="JCI Ezzahra" width={72} height={36} unoptimized className="h-8 w-[64px] object-contain" />
          <span className="font-semibold text-white/85">JCI Ezzahra</span>
        </div>
        <span className="h-5 w-px bg-white/15" aria-hidden="true" />
        <a
          href="https://www.instagram.com/parcelup_/?hl=fr"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
        >
          <Image src="/parcelup1.png" alt="ParcelUp logo" width={32} height={32} unoptimized className="h-8 w-8 object-contain" />
          <span className="font-bold text-white/90">ParcelUp</span>
        </a>
      </div>
    </footer>
  );
}
