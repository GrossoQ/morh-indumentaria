// app/(shop)/cuenta/layout.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LogoutButton } from "@/components/shop/logout-button";
import { CuentaNav } from "@/components/shop/cuenta-nav";

function getInitials(name?: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default async function CuentaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email || "" },
  });
  if (!user) redirect("/login");

  const [orderCount, addressCount] = await Promise.all([
    prisma.order.count({
      where: { OR: [{ userId: user.id }, { guestEmail: user.email }] },
    }),
    prisma.address.count({ where: { userId: user.id } }),
  ]);

  const displayName = user.name || user.email.split("@")[0];
  const initials = getInitials(displayName);

  return (
    <div className="container-page py-6 sm:py-10">
      {/* Cabecera de perfil */}
      <section className="mb-6 flex flex-col gap-4 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-primary-container p-5 text-mimo-on-primary-container sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6 lg:p-8 dark:border-mimo-outline-variant-dark dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-mimo-surface-container-lowest text-mimo-on-primary-container shadow-sm sm:h-16 sm:w-16 dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-primary-container-dark">
            <span className="font-headline text-headline-md">
              {initials}
            </span>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate font-headline text-headline-lg-mobile text-mimo-on-primary-container sm:text-headline-lg dark:text-mimo-on-primary-container-dark">
                Hola, {displayName}
              </h1>
              {user.emailVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-mimo-lilac-container px-3 py-1 text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark">
                  <span className="font-body text-label-sm">Cuenta verificada</span>
                </span>
              )}
            </div>
            <p className="truncate font-body text-body-sm text-mimo-on-primary-container sm:text-body-md dark:text-mimo-on-primary-container-dark">
              {user.email}
            </p>
          </div>
        </div>

        <LogoutButton />
      </section>

      {/* Layout 2 columnas: sidebar + contenido */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Sidebar / chips */}
        <aside className="lg:col-span-3">
          <CuentaNav orderCount={orderCount} addressCount={addressCount} />
        </aside>

        {/* Contenido */}
        <section className="min-w-0 lg:col-span-9">{children}</section>
      </div>
    </div>
  );
}