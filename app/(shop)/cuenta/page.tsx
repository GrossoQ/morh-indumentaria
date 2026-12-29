// app/(shop)/cuenta/page.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileEditor } from "@/components/shop/profile-editor";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email || "" },
  });
  if (!user) redirect("/login");

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-headline text-headline-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Mis datos y bordado
        </h2>
      </div>

      <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
        <ProfileEditor
          user={{ name: user.name, email: user.email, phone: user.phone }}
        />
      </div>

      {/* TODO: agregar al User del schema: dni, habitualSize, embroideryText, threadColor */}
      <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        ¿Querés guardar tu texto de bordado y talle habitual para futuras
        compras? Próximamente vas a poder hacerlo desde acá.
      </p>
    </div>
  );
}