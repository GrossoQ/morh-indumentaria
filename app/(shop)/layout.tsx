// app/(shop)/layout.tsx
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/shop/cart-drawer";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-mimo-primary focus:px-4 focus:py-2 focus:font-label focus:text-label-lg focus:text-mimo-on-primary dark:focus:bg-mimo-primary-dark dark:focus:text-mimo-on-primary-dark"
      >
        Saltar al contenido
      </a>

      <Header />

      <main id="contenido" className="min-w-0 flex-1">
        {children}
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}