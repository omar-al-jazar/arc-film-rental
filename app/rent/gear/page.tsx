import { redirect } from "next/navigation";

// The gear list lives on one page per category; old links land on the first.
export default function GearIndexPage() {
  redirect("/rent/gear/camera");
}
