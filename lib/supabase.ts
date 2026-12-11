
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export const supabaseUrl =
  "https://pocnrqadczhglcxehvsa.supabase.co";

export const supabaseAnonKey =
  "sb_publishable_QMA5APICqRfffveGPu4jlQ_PaZEwNO9";

export const supabase = createClient<Database>(
  supabaseUrl,
  supabaseAnonKey
);
