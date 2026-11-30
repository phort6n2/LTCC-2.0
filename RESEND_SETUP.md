# Consultation form setup

The consultation form uses the Vercel Function at `/api/consultation` and Resend's email API.

Add these environment variables to the Vercel project for Preview and Production:

- `RESEND_API_KEY` — the Resend API key. Add it in Vercel's Environment Variables panel. Do not commit it to GitHub.
- `RESEND_FROM` — a From address on a domain verified in Resend, such as `Lakes Therapy <hello@murrietatherapy.com>`.
- `CONSULTATION_TO` — the address that should receive consultation requests, such as `info@murrietatherapy.com`.

The From domain must be verified in Resend before the function can send mail. Submit a test request after adding the variables and confirm delivery, reply-to behavior, and spam-folder handling.

The form intentionally collects basic contact and scheduling information only. Do not ask visitors to submit detailed clinical history, crisis information, or other sensitive health information in this form.
