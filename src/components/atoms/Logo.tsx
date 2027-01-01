import { DropletIcon } from "./Icons";

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const textSize = size === "lg" ? "text-4xl" : size === "sm" ? "text-lg" : "text-2xl";
  const iconSize = size === "lg" ? "h-9 w-9" : size === "sm" ? "h-5 w-5" : "h-6 w-6";
  return (
    <div className="flex items-center gap-2">
      <span className={`grid place-items-center rounded-xl bg-electric/15 text-electric ${iconSize === "h-9 w-9" ? "p-2.5" : "p-1.5"}`}>
        <DropletIcon className={iconSize} />
      </span>
      <span className={`font-display font-black tracking-tight text-white ${textSize}`}>
        8ar9in?
      </span>
    </div>
  );
}
