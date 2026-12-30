// components/shop/logout-button.tsx
"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={async () => {
        await signOut({ redirect: false });
        window.location.href = "/";
      }}
      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-mimo-surface-container-lowest px-5 py-2.5 font-label text-label-lg text-mimo-on-surface transition-colors duration-150 hover:bg-mimo-surface-container-low dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      Cerrar sesión
    </button>
  );
}