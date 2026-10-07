"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, MailCheck, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { authClient } from "@/lib/auth-client";

interface OtpVerificationFormProps {
  email: string;
  onBack: () => void;
}

export default function OtpVerificationForm({ email, onBack }: OtpVerificationFormProps) {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  const submitOtp = async (code: string) => {
    if (code.length !== 6 || loading) return;

    setLoading(true);
    await authClient.emailOtp.verifyEmail(
      { email, otp: code },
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

  const handleOtpChange = (value: string) => {
    setOtp(value);
    if (value.length === 6) {
      submitOtp(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Please enter the complete 6-digit code.");
      return;
    }
    await submitOtp(otp);
  };

  const handleResend = async () => {
    if (countdown > 0 || resending || loading) return;
    setResending(true);

    await authClient.emailOtp.sendVerificationOtp(
      { email, type: "email-verification" },
      {
        onRequest: () => setResending(true),
        onSuccess: () => {
          toast.success("Verification code resent to your email.");
          setResending(false);
          setCountdown(60);
          setOtp("");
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

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex justify-center items-center">
          <InputOTP
            maxLength={6}
            value={otp}
            onChange={handleOtpChange}
            disabled={loading}
            autoFocus
          >
            <InputOTPGroup className="gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="w-11 h-14 sm:w-12 sm:h-14 text-xl font-mono font-semibold rounded-lg border-input"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          type="submit"
          className="w-full active:scale-[0.98] transition-all"
          disabled={loading || otp.length !== 6}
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
