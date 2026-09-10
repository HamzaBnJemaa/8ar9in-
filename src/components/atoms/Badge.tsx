import { toneToClasses } from "@/lib/categories";

interface BadgeProps {
  label: string;
  tone: "safe" | "caution" | "danger" | "info";
  size?: "sm" | "md";
}

export function Badge({ label, tone, size = "md" }: BadgeProps) {
  const c = toneToClasses(tone);
  const sizing = size === "sm" ? "text-[11px] px-2 py-0.5" : "text-xs px-2.5 py-1";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-body font-medium ${c.bg} ${c.border} ${c.text} ${sizing}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.fill}`} />
      {label}
    </span>
  );
}
