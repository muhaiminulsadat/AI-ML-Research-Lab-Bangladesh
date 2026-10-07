"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { Lock, Mail, User, Building2, Eye, EyeOff } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import FormField from "@/components/auth/FormField";
import OtpVerificationForm from "./_components/OtpVerificationForm";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import OrDivider from "@/components/auth/OrDivider";

export default function RegisterPage() {
  const [step, setStep] = useState<"form" | "otp">("form");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    university: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const { name, email, password, university } = formData;

    await authClient.signUp.email(
      { name, email, password, university },
      {
        onRequest: () => setLoading(true),
        onSuccess: () => {
          toast.success("Account created! Verification code sent.");
          setLoading(false);
          setStep("otp");
        },
        onError: (ctx) => {
          toast.error(ctx.error.message || "Something went wrong.");
          setLoading(false);
        },
      }
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md p-4 mx-auto">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">
            {step === "otp" ? "Verify your email" : "Create an account"}
          </CardTitle>
          <CardDescription className="text-center">
            {step === "otp"
              ? "Confirm the code sent to your email"
              : "Join the ML & AI Research Lab community"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === "otp" ? (
            <OtpVerificationForm
              email={formData.email}
              onBack={() => setStep("form")}
            />
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <FormField
                  id="name"
                  name="name"
                  label="Full Name"
                  icon={User}
                  placeholder="Muhaiminul Islam Sadat"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />

                <FormField
                  id="email"
                  name="email"
                  type="email"
                  label="Email"
                  icon={Mail}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />

                <FormField
                  id="university"
                  name="university"
                  label="University"
                  icon={Building2}
                  placeholder="BUET"
                  value={formData.university}
                  onChange={handleChange}
                  disabled={loading}
                />

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      className="pl-9 pr-10"
                      disabled={loading}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating account..." : "Sign Up"}
                </Button>
              </form>

              <div className="mt-4 space-y-4">
                <OrDivider />
                <GoogleSignInButton callbackURL="/dashboard" disabled={loading} />
              </div>

              <div className="mt-4 text-center text-sm">
                Already have an account?{" "}
                <Link href="/login" className="text-primary hover:underline">
                  Sign in
                </Link>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
