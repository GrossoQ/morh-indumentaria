// components/admin/reports-period-selector.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

const OPTIONS = [
  { value: "30d", label: "Últimos 30 días" },
  { value: "quarter", label: "Último trimestre" },
  { value: "year", label: "Año actual" },
] as const;

export function ReportsPeriodSelector({ current }: { current: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const onChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "30d") params.delete("period");
    else params.set("period", value);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <select
      value={current}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Período del reporte"
      className="rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 py-2.5 font-label text-label-sm text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
    >
      {OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}