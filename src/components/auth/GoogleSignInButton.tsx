"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type GoogleSignInButtonProps = {
  callbackURL: string;
  disabled?: boolean;
  className?: string;
};

export default function GoogleSignInButton({
  callbackURL,
  disabled = false,
  className,
}: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleRestore = () => {
      setLoading(false);
    };

    window.addEventListener("pageshow", handleRestore);
    document.addEventListener("visibilitychange", handleRestore);

    return () => {
      window.removeEventListener("pageshow", handleRestore);
      document.removeEventListener("visibilitychange", handleRestore);
    };
  }, []);

  const handleClick = async () => {
    setLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      if (error) {
        toast.error(error.message || "Google sign-in failed.");
        setLoading(false);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google sign-in failed.");
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleClick}
      disabled={disabled || loading}
      className={cn("w-full gap-2 transition-all active:scale-[0.97]", className)}
    >
      {loading ? (
        <Loader2 className="animate-spin" />
      ) : (
        <Image src="/google.svg" alt="" width={16} height={16} />
      )}
      Continue with Google
    </Button>
  );
}
