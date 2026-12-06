"use client";

import { useState, useTransition } from "react";
import { decideOrder, handOverOrder } from "@/app/actions/booking-actions";
import { Button } from "@/components/ui/button";

type Action = "confirm" | "handover" | "cancel";

const LABEL: Record<Action, string> = {
  confirm: "أكّد",
  handover: "سلّم",
  cancel: "ألغِ",
};

export default function OrderActions({ orderRef, actions }: { orderRef: string; actions: Action[] }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function run(action: Action) {
    if (action === "cancel" && !window.confirm("تلغي الحجز؟ تواريخه بتنفتح بالموقع.")) return;
    setError(undefined);
    startTransition(async () => {
      const result = action === "handover" ? await handOverOrder(orderRef) : await decideOrder(orderRef, action);
      setError(result.error);
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button
            key={action}
            size="sm"
            variant={action === "cancel" ? "outline" : "default"}
            disabled={isPending}
            onClick={() => run(action)}
          >
            {LABEL[action]}
          </Button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
