import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
 "https://qmtnzmvulwfqswqovgsd.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFtdG56bXZ1bHdmcXN3cW92Z3NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3NzUzNDYsImV4cCI6MjA4MDM1MTM0Nn0.sQvw0L2ZBMV71VsSq5HRSWb_k_vTtfbZwSQFPibuRDU"
);
