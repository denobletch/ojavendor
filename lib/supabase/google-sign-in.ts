
import { createClient } from "@/lib/supabase/client";

export async function signInWithGoogle(next = "/auth") {
  const supabase = createClient();

  const redirectUrl = new URL(
    "/auth/callback",
    window.location.origin
  );

  if (next !== "/auth") {
    redirectUrl.searchParams.set("next", next);
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectUrl.toString(),
      queryParams: {
        access_type: "offline",
        prompt: "select_account",
      },
    },
  });

  if (error) {
    throw error;
  }
}
