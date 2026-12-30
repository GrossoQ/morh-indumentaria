// app/admin/template.tsx
export default function AdminTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="animate-admin-page">{children}</div>;
}
