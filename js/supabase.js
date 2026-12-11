const SUPABASE_URL = "https://qocasvbhhustumcpuufg.supabase.co";

const SUPABASE_KEY = "sb_publishable_ALEWJMeMoZuqHlIEYrZm3A_iyhqjUW5";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase berhasil terhubung 💗");