import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ewsyfddvxecdodscgnmu.supabase.co'
const supabaseKey = 'sb_publishable_vugpENiicS12jzn6WLtEPw_9JbdDONm'

export const supabase = createClient(supabaseUrl, supabaseKey)
