import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://pocnrqadczhglcxehvsa.supabase.co";

const supabaseAnonKey = "sb_publishable_QMA5APICqRfffveGPu4jlQ_PaZEwNO9";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);