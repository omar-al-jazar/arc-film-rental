import Link from "next/link";
import { getAllEquipment } from "@/lib/supabase/queries";
import AddEquipmentForm from "@/components/add-equipment-form";
import PhotoAddEquipment from "@/components/photo-add-equipment";
import CollapsibleSection from "@/components/collapsible-section";
import InventoryView from "@/components/inventory/inventory-view";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { PrinterIcon } from "lucide-react";

export default async function InventoryPage({
  searchParams,
}: PageProps<"/owner/inventory">) {
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "";
  const search = typeof params.search === "string" ? params.search : "";

  const items = await getAllEquipment({ status, search });

  return (
    <div className="flex flex-col gap-6">
      <CollapsibleSection title="إضافة معدات">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">إضافة من صورة</h3>
            <PhotoAddEquipment />
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">إضافة يدوي</h3>
            <AddEquipmentForm />
          </div>
        </div>
      </CollapsibleSection>

      <Card className="flex-row flex-wrap items-center gap-3 p-5">
        <form className="flex flex-1 flex-wrap items-center gap-3">
          <Input
            name="search"
            defaultValue={search}
            placeholder="ابحث بالاسم أو الباركود"
            className="min-w-[180px] flex-1"
          />
          <NativeSelect name="status" defaultValue={status}>
            <option value="">كل الحالات</option>
            <option value="available">متاح</option>
            <option value="checked_out">طالع</option>
            <option value="maintenance">صيانة</option>
          </NativeSelect>
          <Button type="submit">فلتر</Button>
        </form>
        <Link
          href="/owner/inventory/labels"
          aria-label="اطبع ملصقات الباركود"
          title="اطبع ملصقات الباركود"
          className={buttonVariants({ variant: "outline", size: "icon" })}
        >
          <PrinterIcon />
        </Link>
      </Card>

      <InventoryView items={items} />
    </div>
  );
}
