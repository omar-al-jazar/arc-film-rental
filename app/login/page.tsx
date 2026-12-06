import LoginForm from "@/components/login-form";
import { STAFF_ROOT } from "@/app/fonts";
import { safeRedirectPath } from "@/lib/security/safe-redirect";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const params = await searchParams;
  const raw = typeof params.next === "string" ? params.next : undefined;
  const next = raw ? safeRedirectPath(raw, "") || undefined : undefined;

  return (
    <div {...STAFF_ROOT} className={`${STAFF_ROOT.className} flex min-h-screen flex-col`}>
      <LoginForm next={next} />
    </div>
  );
}
