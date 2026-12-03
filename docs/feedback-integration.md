# Contact and feedback email

The contact form and feedback button both submit to `/api/feedback`. The API validates each submission and sends a plain-text email through Resend. It does not store submissions in browser storage, files, or memory.

## Required environment variables

Set these in Vercel. The committed `.env.example` contains placeholders only:

- `RESEND_API_KEY`: API key created in Resend. Keep it server-side.
- `RESEND_FROM`: sender identity using a domain verified with Resend, for example `Portfolio <hello@your-verified-domain.com>`.
- `CONTACT_TO_EMAIL`: inbox where contact and feedback messages should arrive.

## Resend setup

1. Create a Resend account.
2. Add your sending domain in Resend and publish the DNS records Resend provides. Wait until Resend verifies the domain.
3. Create a Resend API key.
4. In Vercel, open **Project Settings → Environment Variables**. Add all three variables for **Production** and **Preview**, using your own verified sender and recipient addresses.
5. Redeploy the project so the new environment variables are available to the serverless function.
6. Submit a test from both forms and confirm the messages arrive at `CONTACT_TO_EMAIL`. The visitor's email, when provided, is set as the reply-to address.

Never put `RESEND_API_KEY` in frontend code or commit its real value. Local environment files are ignored by Git; `.env.example` is safe to commit because it contains placeholders.

## Request behavior

The API accepts `POST` requests with a JSON body. `name` and `email` are optional; `message` is required. The forms send a `type` of `contact` or `feedback` and include a hidden honeypot field. Invalid, oversized, or bot-filled submissions are rejected. If Resend is not configured or its send request fails, the API returns an error instead of reporting success or falling back to unreliable storage.
