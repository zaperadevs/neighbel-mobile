import type { SupabaseClient, User } from "@supabase/supabase-js";

export interface VerificationStatus {
  isVerified: boolean;
  email: string | null;
  lastSignInAt: string | null;
}

export async function checkEmailVerification(client: SupabaseClient): Promise<VerificationStatus> {
  const {
    data: { user },
    error,
  } = await client.auth.getUser();

  if (error || !user) {
    return { isVerified: false, email: null, lastSignInAt: null };
  }

  const isVerified = !!user.email_confirmed_at;

  return {
    isVerified,
    email: user.email || null,
    lastSignInAt: user.last_sign_in_at || null,
  };
}

export function isEmailVerified(user: User | null): boolean {
  if (!user) return false;
  return !!user.email_confirmed_at;
}

export function requireVerifiedEmail(user: User | null): void {
  if (!user) {
    throw new EmailNotVerifiedError("You must be logged in to perform this action.");
  }

  if (!user.email_confirmed_at) {
    throw new EmailNotVerifiedError("Please verify your email to continue.");
  }
}

export function checkVerifiedEmail(user: User | null): {
  allowed: boolean;
  reason?: string;
  canResend: boolean;
} {
  if (!user) {
    return {
      allowed: false,
      reason: "You must be logged in to perform this action.",
      canResend: false,
    };
  }

  if (!user.email_confirmed_at) {
    return {
      allowed: false,
      reason: "Please verify your email to continue.",
      canResend: true,
    };
  }

  return { allowed: true, canResend: false };
}

export type ResendVerificationEmailOptions = {
  emailRedirectTo: string;
};

export async function resendVerificationEmail(
  client: SupabaseClient,
  options: ResendVerificationEmailOptions,
): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const {
      data: { user },
    } = await client.auth.getUser();

    if (!user?.email) {
      return { success: false, error: "No email found for current user" };
    }

    const { data: profile } = await client
      .from("profiles")
      .select("role, seller_type, email_verified")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role === "seller" && profile?.seller_type === "for_sale_by_owner") {
      if (profile.email_verified) {
        return { success: false, error: "Email is already verified" };
      }
      const { error } = await client.functions.invoke("auto-confirm-fsbo", {
        body: { userId: user.id, email: user.email, fullName: null },
      });
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    }

    if (user.email_confirmed_at) {
      return { success: false, error: "Email is already verified" };
    }

    const { error } = await client.auth.resend({
      type: "signup",
      email: user.email,
      options: {
        emailRedirectTo: options.emailRedirectTo,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to resend verification email",
    };
  }
}

export class EmailNotVerifiedError extends Error {
  constructor(message: string = "Email verification required") {
    super(message);
    this.name = "EmailNotVerifiedError";
  }
}
