import StaffBookingForm from "@/components/bookings/staff-booking-form";
import { getPublicDeliveryFee, listPublicDeliveryZones } from "@/lib/rent/catalog";
import { riyadhToday } from "@/lib/rent/dates";
import { getAllEquipment } from "@/lib/supabase/queries";

export default async function NewBookingPage({ searchParams }: PageProps<"/manager/bookings/new">) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const [equipment, zones, fallbackFee] = await Promise.all([
    getAllEquipment(),
    listPublicDeliveryZones(),
    getPublicDeliveryFee(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-semibold">إضافة حجز</h1>
        <p className="text-sm text-muted-foreground">
          للحجوزات بالجوال أو الواتساب أو اللي يجون للمستودع. ينأكد أول ما تحفظه ويقفل هالتواريخ بالموقع.
        </p>
      </div>
      <StaffBookingForm
        pieces={equipment.map((item) => ({
          barcode: item.barcode,
          name: item.name,
          category: item.category,
          dayRateSar: item.day_rate_sar == null ? null : Number(item.day_rate_sar),
        }))}
        zones={zones}
        fallbackFeeSar={fallbackFee}
        today={riyadhToday()}
        initial={{ barcode: first(params.barcode), start: first(params.start) }}
      />
    </div>
  );
}
