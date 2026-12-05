import AdminLayout from "@/components/AdminLayout";

export const metadata = { title: "Admin — AMF Micro Finance" };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
}
