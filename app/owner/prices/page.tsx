import PriceRow from "@/components/price-row";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { setDayRate } from "@/lib/rent/cart-rules";
import type { EquipmentCategory } from "@/lib/supabase/types";

const SECTIONS: { category: EquipmentCategory; title: string }[] = [
  { category: "camera", title: "كاميرات وعدسات" },
  { category: "lighting", title: "إضاءة" },
  { category: "grip", title: "قبضة ومساند" },
];

export default async function OwnerPricesPage() {
  const supabase = await createClient();
  const [equipment, sets] = await Promise.all([
    supabase.from("equipment").select("name, category, day_rate_sar").order("name"),
    supabase.from("gear_sets").select("slug, name, category, day_rate_sar, gear_set_members(equipment(day_rate_sar))").order("sort_order"),
  ]);
  if (equipment.error) throw equipment.error;
  if (sets.error) throw sets.error;

  // One row per product name; units of the same name share one price (they show as one card in the shop).
  const products = new Map<string, { name: string; category: EquipmentCategory; units: number; rates: Set<number | null> }>();
  for (const row of equipment.data ?? []) {
    const rate = row.day_rate_sar == null ? null : Number(row.day_rate_sar);
    const product = products.get(row.name) ?? { name: row.name, category: row.category, units: 0, rates: new Set() };
    product.units += 1;
    product.rates.add(rate);
    products.set(row.name, product);
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">الأسعار</h1>
        <p className="text-sm text-muted-foreground">
          سعر اليوم شامل الضريبة. أي تعديل يطلع بالموقع على طول، ويتغيّر لكل القطع اللي لها نفس الاسم.
        </p>
      </header>

      {(sets.data ?? []).length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">الأطقم</h2>
          <Card className="gap-0 divide-y divide-border p-0">
            {(sets.data ?? []).map((set) => {
              const members = (set.gear_set_members ?? []).map((member) => {
                const equipment = Array.isArray(member.equipment) ? member.equipment[0] : member.equipment;
                return { dayRateSar: equipment?.day_rate_sar == null ? null : Number(equipment.day_rate_sar) };
              });
              const sum = setDayRate({ setRateSar: null, members });
              return (
                <PriceRow
                  key={set.slug}
                  kind="set"
                  id={set.slug}
                  label={set.name}
                  note={`${members.length} قطع · اتركه فاضي ويصير مجموع العدسات${sum != null ? ` (${sum})` : ""}`}
                  dayRateSar={set.day_rate_sar == null ? null : Number(set.day_rate_sar)}
                  placeholder={sum != null ? String(sum) : undefined}
                />
              );
            })}
          </Card>
        </section>
      ) : null}

      {SECTIONS.map(({ category, title }) => {
        const rows = [...products.values()].filter((product) => product.category === category);
        if (rows.length === 0) return null;
        return (
          <section key={category} className="flex flex-col gap-2">
            <h2 className="font-semibold">{title}</h2>
            <Card className="gap-0 divide-y divide-border p-0">
              {rows.map((product) => {
                const rates = [...product.rates];
                return (
                  <PriceRow
                    key={product.name}
                    kind="product"
                    id={product.name}
                    label={product.name}
                    note={`${product.units === 1 ? "قطعة وحدة" : `${product.units} قطع`}${rates.length > 1 ? " · أسعارها مختلفة، الحفظ يوحّدها" : ""}`}
                    dayRateSar={rates.length === 1 ? rates[0] : null}
                  />
                );
              })}
            </Card>
          </section>
        );
      })}
    </div>
  );
}
