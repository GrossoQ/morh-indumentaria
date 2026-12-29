// components/shop/product-details-tabs.tsx
"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

type Tab = {
  id: string;
  label: string;
  content: string;
};

export function ProductDetailsTabs({
  description,
  care,
  shipping,
}: {
  description: string;
  care: string;
  shipping: string;
}) {
  const tabs: Tab[] = [
    { id: "desc", label: "Descripción y tela", content: description },
    { id: "care", label: "Cuidados de lavado", content: care },
    { id: "ship", label: "Envíos y cambios", content: shipping },
  ];

  const [active, setActive] = useState("desc");
  const [openMobile, setOpenMobile] = useState<string | null>("desc");

  return (
    <section
      aria-label="Información adicional"
      className="rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-low p-4 sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark"
    >
      {/* ===== Desktop: tabs ===== */}
      <div className="hidden sm:block">
        <div
          role="tablist"
          className="mb-4 flex flex-wrap gap-2 border-b border-mimo-outline-variant pb-3 dark:border-mimo-outline-variant-dark"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active === t.id}
              onClick={() => setActive(t.id)}
              className={`rounded-full px-4 py-2 font-label text-label-lg transition-colors duration-150 ${
                active === t.id
                  ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                  : "border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface hover:border-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:border-mimo-primary-dark"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tabs.map((t) => (
          <div
            key={t.id}
            role="tabpanel"
            hidden={active !== t.id}
            className="max-w-prose text-pretty whitespace-pre-line font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
          >
            {t.content}
          </div>
        ))}
      </div>

      {/* ===== Mobile: acordeón ===== */}
      <div className="flex flex-col gap-2 sm:hidden">
        {tabs.map((t) => {
          const isOpen = openMobile === t.id;
          return (
            <div
              key={t.id}
              className="overflow-hidden rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
            >
              <button
                type="button"
                onClick={() => setOpenMobile(isOpen ? null : t.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span className="font-label text-label-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  {t.label}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-mimo-on-surface-variant transition-transform duration-150 dark:text-mimo-on-surface-variant-dark ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="whitespace-pre-line border-t border-mimo-outline-variant px-4 py-3 text-pretty font-body text-body-sm text-mimo-on-surface-variant dark:border-mimo-outline-variant-dark dark:text-mimo-on-surface-variant-dark">
                  {t.content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}