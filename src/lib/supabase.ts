
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabasePublishableKey = import.meta.env
  .VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

function validateSupabaseUrl(url: string): boolean {
  try {
    const parsedUrl = new URL(url);

    return (
      parsedUrl.protocol === "https:" &&
      parsedUrl.hostname.length > 0
    );
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabasePublishableKey &&
  validateSupabaseUrl(supabaseUrl),
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabasePublishableKey!, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
      db: {
        schema: "public",
      },
    })
  : null;

export function getSupabaseConfigurationError(): string | null {
  if (!supabaseUrl) {
    return "A variável VITE_SUPABASE_URL não foi configurada.";
  }

  if (!validateSupabaseUrl(supabaseUrl)) {
    return "A URL do Supabase é inválida.";
  }

  if (!supabasePublishableKey) {
    return "A variável VITE_SUPABASE_PUBLISHABLE_KEY não foi configurada.";
  }

  return null;
}
