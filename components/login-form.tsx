"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { login, type LoginState } from "@/app/actions/auth-actions";
import { createClient } from "@/lib/supabase/client";
import { getBiometricLabel, isPasskeyAvailable } from "@/lib/webauthn-device";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { FingerprintIcon } from "lucide-react";
import ArcMark from "@/components/arc-mark";
import { safeRedirectPath } from "@/lib/security/safe-redirect";

const initialState: LoginState = {};
const PIN_LENGTH = 6;
const ROLE_LABEL = { owner: "المالك", manager: "مدير المستودع" } as const;

export default function LoginForm({ next }: { next?: string }) {
  const safeNext = next ? safeRedirectPath(next, "") : "";
  const [role, setRole] = useState<"owner" | "manager">("manager");
  const [pin, setPin] = useState("");
  const [state, formAction, pending] = useActionState(async (prev: LoginState, formData: FormData) => {
    const result = await login(prev, formData);
    if (result.error) setPin("");
    return result;
  }, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [biometricLabel, setBiometricLabel] = useState<string | null>(null);
  const [biometricPending, setBiometricPending] = useState(false);
  const [biometricError, setBiometricError] = useState<string | null>(null);
  const [passkeyPromptOpen, setPasskeyPromptOpen] = useState(false);
  const [settingUpPasskey, setSettingUpPasskey] = useState(false);

  useEffect(() => {
    let cancelled = false;
    isPasskeyAvailable().then((available) => {
      if (cancelled || !available) return;
      setBiometricLabel(getBiometricLabel());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-submit the moment all 6 digits are in — no separate "دخول" tap.
  useEffect(() => {
    if (pin.length === PIN_LENGTH && !pending) {
      formRef.current?.requestSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  function navigateToDestination() {
    window.location.assign(safeRedirectPath(state.destination, "/"));
  }

  useEffect(() => {
    if (!state.success) return;
    let cancelled = false;
    const dismissKey = `passkey-prompt-dismissed:${role}`;
    (async () => {
      const alreadyDismissed = window.localStorage.getItem(dismissKey) === "1";
      const offerEnrollment = !state.hasPasskey && !alreadyDismissed && (await isPasskeyAvailable());
      if (cancelled) return;
      if (offerEnrollment) {
        setPasskeyPromptOpen(true);
      } else {
        navigateToDestination();
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  async function signInWithBiometric() {
    setBiometricPending(true);
    setBiometricError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPasskey();
    if (error) {
      setBiometricPending(false);
      setBiometricError(error.message);
      return;
    }
    window.location.assign(safeRedirectPath(safeNext || undefined, "/"));
  }

  async function setupPasskey() {
    setSettingUpPasskey(true);
    const supabase = createClient();
    await supabase.auth.registerPasskey();
    navigateToDestination();
  }

  function dismissPasskeyPrompt() {
    window.localStorage.setItem(`passkey-prompt-dismissed:${role}`, "1");
    navigateToDestination();
  }

  return (
    <div className="arc-bay flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="justify-items-center text-center">
          <ArcMark />
          <CardTitle className="sr-only">ARC</CardTitle>
          <CardDescription>سجّل دخولك عشان تكمل</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <ToggleGroup
            value={[role]}
            onValueChange={(value) => {
              const next = value[0];
              if (next === "owner" || next === "manager") {
                setRole(next);
                setPin("");
              }
            }}
            className="w-full"
          >
            <ToggleGroupItem value="manager" className="flex-1">
              مدير المستودع
            </ToggleGroupItem>
            <ToggleGroupItem value="owner" className="flex-1">
              المالك
            </ToggleGroupItem>
          </ToggleGroup>

          <form ref={formRef} action={formAction} className="flex flex-col items-center gap-2">
            <input type="hidden" name="role" value={role} />
            <input type="hidden" name="pin" value={pin} />
            {safeNext ? <input type="hidden" name="next" value={safeNext} /> : null}
            <p className="text-sm text-muted-foreground">اكتب رمز {ROLE_LABEL[role]} من 6 أرقام</p>
            <InputOTP
              containerClassName="[direction:ltr]"
              maxLength={PIN_LENGTH}
              value={pin}
              onChange={setPin}
              disabled={pending}
              inputMode="numeric"
            >
              <InputOTPGroup>
                {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                  <InputOTPSlot key={i} index={i} aria-invalid={!!state.error} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <button type="submit" className="sr-only" disabled={pending || pin.length < PIN_LENGTH}>
              دخول
            </button>
          </form>

          <div className="h-4 text-center text-sm text-destructive">{state.error}</div>

          {biometricLabel ? (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={biometricPending}
              onClick={signInWithBiometric}
            >
              <FingerprintIcon data-icon="inline-start" />
              {biometricPending ? "يتحقق…" : `ادخل بـ ${biometricLabel}`}
            </Button>
          ) : null}
          {biometricError ? <p className="text-xs text-destructive">{biometricError}</p> : null}
        </CardContent>
      </Card>

      <Dialog open={passkeyPromptOpen} onOpenChange={(open) => !open && dismissPasskeyPrompt()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تبي دخول أسرع؟</DialogTitle>
            <DialogDescription>
              سجّل هالجهاز عشان تدخل المرة الجاية بـ Face ID أو Touch ID أو بصمتك،
              بدل ما تكتب الرمز.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={dismissPasskeyPrompt} disabled={settingUpPasskey}>
              مو الحين
            </Button>
            <Button onClick={setupPasskey} disabled={settingUpPasskey}>
              {settingUpPasskey ? "يجهّز…" : "جهّزه"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
