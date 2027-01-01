import Image from "next/image";

export function Footer() {
  return (
    <footer className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-5 pb-7 pt-10 text-center font-body text-[10px] text-storm-fog sm:flex-row sm:justify-center sm:gap-5">
      <div className="flex items-center gap-2.5">
        <Image src="/jci.png" alt="JCI Ezzahra" width={72} height={36} unoptimized className="h-8 w-[64px] object-contain" />
        <span>Powered by <span className="font-semibold text-white/80">JCI Ezzahra</span></span>
      </div>
      <span className="hidden h-5 w-px bg-white/10 sm:block" aria-hidden="true" />
      <span className="inline-flex items-center gap-1.5">
        <Image src="/parcelup1.png" alt="ParcelUp logo" width={32} height={32} unoptimized className="h-8 w-8 object-contain" />
        <span>Developed by <a href="https://www.instagram.com/parcelup_/?hl=fr" target="_blank" rel="noopener noreferrer" className="font-bold text-white/90">ParcelUp</a></span>
      </span>
    </footer>
  );
}
