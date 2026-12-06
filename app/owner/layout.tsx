import { requireRole } from "@/lib/auth/session";
import { OWNER_ONLY } from "@/lib/auth/roles";
import NavBar from "@/components/nav-bar";
import { STAFF_ROOT } from "@/app/fonts";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function OwnerLayout({ children }: LayoutProps<"/owner">) {
  const profile = await requireRole(OWNER_ONLY);

  return (
    <div {...STAFF_ROOT} className={`${STAFF_ROOT.className} flex min-h-screen flex-col`}>
      <NavBar
        title="المالك"
        name={profile.name}
        links={[
          { href: "/owner", label: "الرئيسية" },
          { href: "/owner/inventory", label: "المخزون" },
          { href: "/owner/prices", label: "الأسعار" },
          { href: "/owner/orders", label: "طلبات المكتب" },
          { href: "/owner/bookings", label: "الحجوزات" },
          { href: "/owner/calendar", label: "التقويم" },
          { href: "/owner/staff", label: "الموظفين" },
          { href: "/owner/settings", label: "الإعدادات" },
        ]}
      />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
