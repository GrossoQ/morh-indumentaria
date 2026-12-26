// components/shop/logout-button.tsx
"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  return (
    <Button
        variant="outline"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:border-gray-700 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-950/30"
        >
        <LogOut className="mr-2 h-4 w-4" />
        Cerrar sesión
    </Button>
  );
}