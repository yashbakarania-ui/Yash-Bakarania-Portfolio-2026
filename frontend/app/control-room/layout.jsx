import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentAdmin } from "@/lib/auth";
import AdminSidebar from "@/components/admin/Sidebar";
import CustomCursor from "@/components/CustomCursor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Control Room", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/control-room/login");
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] grain">
      <CustomCursor />
      <div className="flex">
        <AdminSidebar user={admin} />
        <main className="flex-1 min-w-0 pt-20 md:pt-0">
          <div className="px-6 md:px-10 lg:px-14 py-10 md:py-12 max-w-[1280px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
