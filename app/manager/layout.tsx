import { requireRole } from "@/lib/auth/session";
import { STAFF } from "@/lib/auth/roles";
import NavBar from "@/components/nav-bar";
import { STAFF_ROOT } from "@/app/fonts";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function ManagerLayout({ children }: LayoutProps<"/manager">) {
  const profile = await requireRole(STAFF);

  return (
    <div {...STAFF_ROOT} className={`${STAFF_ROOT.className} flex min-h-screen flex-col`}>
      <NavBar
        title="مكتب المستودع"
        name={profile.name}
        links={[
          { href: "/manager", label: "اليوم" },
          { href: "/manager/calendar", label: "التقويم" },
          { href: "/manager/checkout", label: "تسليم من المكتب" },
          { href: "/manager/return", label: "إرجاع" },
          { href: "/manager/orders", label: "طلبات المكتب" },
          { href: "/manager/add-equipment", label: "إضافة معدات" },
          { href: "/manager/settings", label: "الإعدادات" },
        ]}
      />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
