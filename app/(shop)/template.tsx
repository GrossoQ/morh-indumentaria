// app/(shop)/template.tsx
export default function ShopTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="animate-admin-page">{children}</div>;
}
