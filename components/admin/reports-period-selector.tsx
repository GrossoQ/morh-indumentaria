// components/admin/reports-period-selector.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { CustomSelect } from "@/components/ui/custom-select";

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
    <CustomSelect
      value={current}
      onChange={onChange}
      options={OPTIONS}
      ariaLabel="Período del reporte"
      align="right"
      buttonClassName="min-w-[175px] font-label text-label-sm"
    />
  );
}