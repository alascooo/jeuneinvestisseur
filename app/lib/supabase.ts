// lib/supabase.ts
import { createClient } from "@supabase/supabase-js";

// Remplace par tes propres identifiants que tu trouveras dans 
// Paramètres > API sur ton tableau de bord Supabase
const supabaseUrl = 'https://phkjryoxuqsdhmtoeatl.supabase.co'
const supabaseAnonKey = 'sb_publishable_sqn9g-epR5DNwwTjJBvH6A_9gTjoMxg'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)