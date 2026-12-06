import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { STAFF_ROOT } from "@/app/fonts";

export default function NotFound() {
  return (
    <div {...STAFF_ROOT} className={`${STAFF_ROOT.className} flex min-h-screen items-center justify-center p-4`}>
      <Card className="w-full max-w-md items-center gap-3 p-8 text-center">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="font-heading text-lg font-semibold">الصفحة مو موجودة</h1>
        <p className="text-sm text-muted-foreground">الصفحة هذي مو موجودة أو انتقلت.</p>
        <Link href="/" className={buttonVariants({ className: "mt-2" })}>
          رجوع لـ ARC
        </Link>
      </Card>
    </div>
  );
}
