import { createClient } from '@supabase/supabase-js';

// Both values are public by design. Row-level security protects the data.
export const supabase = createClient(
  'https://atbjdagmxwjazwjhfsxf.supabase.co',
  'sb_publishable_ybarKfzMMm6EkDdxkkz-RQ_EQpWK-Zr',
);
