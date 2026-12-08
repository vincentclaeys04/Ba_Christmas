# BA Christmas Challenge
1. Create a Supabase project; run `supabase/schema.sql` in the SQL editor.
2. Auth: enable Email (create the host user manually, disable sign-ups) and Anonymous sign-ins (players).
3. `cp .env.example .env.local`, fill the two variables, then `npm i && npm run dev`. Deploy by importing the repo on Vercel with the same env vars.
Security: correct answers sit in `question_keys` (host-only RLS); players write only via `join_game` / `submit_answer`, which validate state, timing, duplicates and compute scores server-side.
