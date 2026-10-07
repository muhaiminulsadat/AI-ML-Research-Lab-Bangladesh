"use client";

import { useState, useRef, useEffect, KeyboardEvent, ClipboardEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, MailCheck, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface OtpVerificationFormProps {
  email: string;
  onBack: () => void;
}

export default function OtpVerificationForm({ email, onBack }: OtpVerificationFormProps) {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const isCountingDown = countdown > 0;

  useEffect(() => {
    if (!isCountingDown) return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isCountingDown]);

  const otpValue = digits.join("");

  const submitOtp = async (code: string) => {
    if (code.length !== 6 || loading) return;

    setLoading(true);
    await authClient.emailOtp.verifyEmail(
      {
        email,
        otp: code,
      },
      {
        onRequest: () => setLoading(true),
        onSuccess: () => {
          toast.success("Email verified successfully! Welcome.");
          router.push("/dashboard");
          router.refresh();
        },
        onError: (ctx) => {
          toast.error(ctx.error.message || "Invalid or expired verification code.");
          setLoading(false);
        },
      }
    );
  };

  const handleDigitChange = (index: number, value: string) => {
    const char = value.slice(-1);
    if (char && !/^\d$/.test(char)) return;

    const nextDigits = [...digits];
    nextDigits[index] = char;
    setDigits(nextDigits);

    if (char && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    const completed = nextDigits.join("");
    if (completed.length === 6 && !nextDigits.includes("")) {
      submitOtp(completed);
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const digitsOnly = pastedData.replace(/\D/g, "").slice(0, 6);
    if (!digitsOnly) return;

    const nextDigits = [...digits];
    for (let i = 0; i < 6; i++) {
      nextDigits[i] = digitsOnly[i] || "";
    }
    setDigits(nextDigits);

    const targetIndex = Math.min(digitsOnly.length, 5);
    inputRefs.current[targetIndex]?.focus();

    if (digitsOnly.length === 6) {
      submitOtp(digitsOnly);
    }
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (otpValue.length !== 6) {
      toast.error("Please enter the complete 6-digit code.");
      return;
    }
    await submitOtp(otpValue);
  };

  const handleResend = async () => {
    if (countdown > 0 || resending || loading) return;
    setResending(true);

    await authClient.emailOtp.sendVerificationOtp(
      {
        email,
        type: "email-verification",
      },
      {
        onRequest: () => setResending(true),
        onSuccess: () => {
          toast.success("Verification code resent to your email.");
          setResending(false);
          setCountdown(60);
          setDigits(["", "", "", "", "", ""]);
          inputRefs.current[0]?.focus();
        },
        onError: (ctx) => {
          toast.error(ctx.error.message || "Failed to resend code.");
          setResending(false);
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
          <MailCheck className="w-6 h-6" />
        </div>
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit code sent to{" "}
          <span className="font-semibold text-foreground">{email}</span>
        </p>
      </div>

      <form onSubmit={handleVerify} className="space-y-6">
        <div className="flex justify-center items-center gap-2 sm:gap-2.5">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              disabled={loading}
              aria-label={`Digit ${index + 1} of 6`}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              onChange={(e) => handleDigitChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className={cn(
                "w-11 h-14 sm:w-12 sm:h-14 text-center text-xl font-mono font-semibold rounded-lg",
                "bg-background/80 border border-input text-foreground",
                "focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary",
                "transition-all duration-150 active:scale-95 disabled:opacity-50",
                digit && "border-primary/50 bg-primary/5"
              )}
            />
          ))}
        </div>

        <Button
          type="submit"
          className="w-full active:scale-[0.98] transition-all"
          disabled={loading || otpValue.length !== 6}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify & Continue"
          )}
        </Button>
      </form>

      <div className="flex items-center justify-between pt-2 border-t border-border/50 text-sm">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Edit email
        </button>

        <button
          type="button"
          onClick={handleResend}
          disabled={countdown > 0 || resending || loading}
          className="inline-flex items-center text-primary hover:underline font-medium disabled:text-muted-foreground disabled:no-underline disabled:cursor-not-allowed"
        >
          {resending ? (
            <>
              <RotateCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              Sending...
            </>
          ) : countdown > 0 ? (
            `Resend in ${countdown}s`
          ) : (
            "Resend code"
          )}
        </button>
      </div>
    </div>
  );
}
