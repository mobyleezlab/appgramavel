# Architecture rules
- Generate AI itineraries through the public recommendations endpoint and keep ordered stops in page state, not removed user-route tables; this preserves visitor access without restoring the retired route system.
- Run visitor recommendations in a public Supabase edge function using AI Gateway; read the catalog as anon and validate returned IDs against that catalog so recommendations cannot expose private or invented places. Do not persist or log preference text.
- Initialize Sentry only in production and sanitize outgoing events through a technical-field allowlist; wrap the root with its boundary so provider and route errors are captured.
- Strip URL query strings and fragments from Vercel analytics and performance events to prevent auth callbacks and searches leaking data.
- Keep coupon visibility separate from lifecycle status; filter user queries and enforce visibility in database access policies so disabling preserves expiration and usage history.
- Link delivered admin notifications to their campaign with a cascading foreign key; send campaigns through an admin-validated database function so history and deliveries remain consistent.
- Admin privileges require an MFA-verified (aal2) session, enforced in is_admin()/is_super_admin() and the admin route guard, so a stolen password alone cannot reach admin data.
