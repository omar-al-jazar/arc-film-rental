import PhotoAddEquipment from "@/components/photo-add-equipment";

export default function ManagerAddEquipmentPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        صوّر القطعة الجديدة — كاميرا أو إضاءة أو قبضة — وبنتعرّف عليها ونعطيها باركود
        ونضيفها للمخزون.
      </p>
      <PhotoAddEquipment />
    </div>
  );
}
