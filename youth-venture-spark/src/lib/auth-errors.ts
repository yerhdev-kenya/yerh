/**
 * Translates raw Supabase auth errors into friendly, field-targeted copy so the
 * login / signup forms can render red inline messages next to the offending
 * input instead of only firing a toast.
 */

export type AuthErrorField = "email" | "password" | "name" | "form";

export interface MappedAuthError {
  /** Which input to highlight. `form` means show it above the submit button. */
  field?: AuthErrorField;
  message: string;
}

const GENERIC = "Something went wrong. Please try again.";

function rawMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === "string") return m;
  }
  return "";
}

function statusOf(error: unknown): number | undefined {
  if (error && typeof error === "object" && "status" in error) {
    const s = (error as { status?: unknown }).status;
    if (typeof s === "number") return s;
  }
  return undefined;
}

function codeOf(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    const c = (error as { code?: unknown }).code;
    if (typeof c === "string") return c.toLowerCase();
  }
  return "";
}

export function mapAuthError(error: unknown): MappedAuthError {
  const raw = rawMessage(error);
  const text = raw.toLowerCase();
  const code = codeOf(error);
  const status = statusOf(error);

  if (!raw && !code) return { field: "form", message: GENERIC };

  if (code === "invalid_credentials" || text.includes("invalid login credentials")) {
    return { field: "password", message: "That email or password doesn't look right." };
  }

  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    text.includes("user already registered") ||
    text.includes("already been registered") ||
    text.includes("already exists")
  ) {
    return {
      field: "email",
      message:
        "An account with this email already exists. Sign in instead — if your account was created for you, your password is your phone number. You can also use Forgot password.",
    };
  }

  if (code === "weak_password" || text.includes("password should be at least")) {
    return { field: "password", message: "Use at least 6 characters." };
  }

  if (text.includes("password") && (text.includes("weak") || text.includes("too short"))) {
    return { field: "password", message: "Use at least 6 characters." };
  }

  if (
    code === "over_request_rate_limit" ||
    code === "over_email_send_rate_limit" ||
    status === 429 ||
    text.includes("rate limit") ||
    text.includes("too many requests")
  ) {
    return {
      field: "form",
      message: "Too many attempts. Please wait about a minute and try again.",
    };
  }

  if (code === "email_not_confirmed" || text.includes("email not confirmed")) {
    return {
      field: "email",
      message: "Please confirm your email first — check your inbox for the link we sent.",
    };
  }

  if (
    code === "validation_failed" ||
    text.includes("unable to validate email") ||
    text.includes("invalid email") ||
    text.includes("email address") ||
    text.includes("is invalid")
  ) {
    return { field: "email", message: "Please enter a valid email address." };
  }

  if (text.includes("suspended")) {
    return { field: "form", message: raw };
  }

  if (
    text.includes("failed to fetch") ||
    text.includes("networkerror") ||
    text.includes("network error")
  ) {
    return {
      field: "form",
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }

  if (text.includes("could not load your profile")) {
    return { field: "form", message: raw };
  }

  return { field: "form", message: raw || GENERIC };
}
