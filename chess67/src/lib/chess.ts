// v1.9.1: the app's chess rules = chess.js + Chess960 castling (supabase/functions/_shared/chess960.ts, shared with
// the server). Import Chess from here, never from "chess.js" directly, so 960 positions work everywhere.
export * from "../../supabase/functions/_shared/chess960.ts";
