# Setup: accounts and keys

Never paste a key into a chat, a screenshot or a file that is committed. Keys go only in `.env.local`
on your computer and in Vercel's Environment Variables screen.

## 1. Supabase (database)
1. supabase.com > New project (free plan). Pick a region close to you and save the database password somewhere private.
2. Left menu > **SQL Editor** > New query. Paste all of `supabase/schema.sql` and press Run. You should see "Success".
3. **Project Settings > API**. Copy:
   - **Project URL** into `SUPABASE_URL`
   - the **service_role** key into `SUPABASE_SERVICE_ROLE_KEY` (the secret one, not "anon")

## 2. Resend (email)
1. resend.com > sign up (use the email you want test reports sent to).
2. **API Keys** > Create API key > copy it into `RESEND_API_KEY`.
3. Until you verify a domain, Resend only delivers to your own account email. That is enough for the demo.

## 3. Local test
1. Create `.env.local` in the project folder using `env.example` as the template.
2. `npm run dev`, calculate a result, press "Just get a share link" and open the link.

## 4. Vercel (hosting)
1. vercel.com > Add New > Project > import `gsrija5/llm-cost-optimizer`.
2. Before deploying, open **Environment Variables** and add every name from `env.example`.
   Set `NEXT_PUBLIC_SITE_URL` to your Vercel address once you know it, then redeploy.
3. Deploy. Every `git push` to main redeploys.
