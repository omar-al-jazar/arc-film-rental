import { getOrderHistory } from "@/lib/supabase/queries";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

function formatDate(date: string | null) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("ar-SA-u-nu-latn-ca-gregory", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function OwnerOrdersPage() {
  const orders = await getOrderHistory();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-heading text-lg font-semibold">سجل الطلبات ({orders.length})</h1>
      <Card className="overflow-hidden py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>المشروع</TableHead>
              <TableHead>المستأجر</TableHead>
              <TableHead>القطع</TableHead>
              <TableHead>طلع</TableHead>
              <TableHead>موعد الإرجاع</TableHead>
              <TableHead>رجع</TableHead>
              <TableHead>الحالة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-6 text-center text-muted-foreground">
                  ما فيه طلبات للحين.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.project_name}</TableCell>
                  <TableCell className="text-muted-foreground">{order.renter_name}</TableCell>
                  <TableCell className="text-muted-foreground">{order.items.length}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(order.checked_out_at)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(order.due_date)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(order.returned_at)}</TableCell>
                  <TableCell>
                    <Badge variant={order.status === "active" ? "warn" : "good"}>{order.status === "active" ? "طالع" : "رجع"}</Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
