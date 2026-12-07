# Database and storage setup

Apply `supabase/migrations/202612070001_production.sql` once to a new Supabase project using the SQL editor or the Supabase migration workflow. It creates inventory, photographs, enquiries, appointments, public business settings, administrator roles, activity records and private rate-limit state. No sample inventory, contact information or users are seeded.

Create an owner account through the Supabase dashboard invitation flow. Disable public sign-ups in Auth settings. Configure the canonical site URL, an exact `/admin` recovery redirect for each authorized environment, and a production email provider. Do not allow broad redirect wildcards. After the account exists, grant its role from the privileged SQL editor:

```sql
insert into public.admin_roles (user_id, role, mfa_required)
values ('REPLACE_WITH_INVITED_AUTH_USER_UUID', 'owner', true);
```

The account must enroll and verify an authenticator before accessing privileged data. Roles cannot be created or changed from a browser. RLS checks both the authorized user and `aal2`; changing a frontend guard cannot grant access. [Supabase MFA guidance](https://supabase.com/docs/guides/auth/auth-mfa), [RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security)

Public access is limited to published, non-archived inventory, its photograph metadata and public business settings. Enquiries cannot be inserted directly with an anon key: the controlled server endpoint validates input and Turnstile, then uses service-only transactional RPCs and a durable database rate limiter. Rate-limit keys contain HMAC hashes, not raw IPs. Expired buckets are cleaned on later requests. Rate limiting trusts Vercel's platform IP header; adapt it to a verified proxy header if changing hosts.

The private `motorcycles` storage bucket accepts only validated server uploads. Browser accounts cannot upload arbitrary files, even with an admin session. The endpoint validates an authenticated MFA administrator, decodes image bytes with Sharp, rejects unsupported or animated files, normalizes orientation and strips metadata. It produces 320/640/960/1920 derivatives plus a sanitized 2560px archival copy. The source file is not retained byte-for-byte; owners should keep their original photographs offline.

Public image delivery rechecks the listing policy using the anon client. Authorized admin previews send a bearer token and use temporary object URLs. Private responses are not cached. Public responses can remain visible for up to 30 seconds after unpublishing because of CDN caching. Direct bucket URLs are private. [Storage policy reference](https://supabase.com/docs/guides/storage/security/access-control)

## Migration from the prototype

On the original device, open demo administration and export inventory. Existing `tu-bikes`, `tu-leads` and `tu-settings` localStorage records are read for compatibility but are not automatically deleted or uploaded. New demo changes use IndexedDB. Save the export privately before switching modes.

In production administration, review an import file, verify each record is genuine, and explicitly confirm import. Known demo descriptions and demo slugs are rejected. Imported records receive new IDs and are unpublished; images and private customer enquiries are excluded. Upload photographs separately, verify details, then publish. Failed partial imports report the completed count and keep remaining records available for retry. Confirm the resulting records on another device before manually retiring legacy browser data.

## Verification

`npm run check:security` executes the actual SQL migration in embedded PostgreSQL with Supabase auth/storage schemas stubbed, then tests roles, MFA, permissions, archival, activity logging and rate limits. It also verifies server input validation and image processing. This does not exercise a hosted Supabase gateway or a real Auth/Storage service.

After configuration, use two browser profiles and direct REST/Storage API calls with anon, ordinary-user, admin AAL1 and admin AAL2 tokens. Verify unauthorized reads/writes fail; only published stock is public; image uploads require the server endpoint; customer records never appear publicly; revoked admin access is denied; and a saved listing appears on a second device after refresh. Never use a service-role key for the public-access test.

## Recovery

Inventory deletion archives the record and removes publication. Restore it from **View archive & activity** as an unpublished draft. Photograph deletion is destructive and requires confirmation; recovery requires an object backup. Enquiries can be exported by an authorized administrator; load all enquiry pages before exporting. Apply the owner's retention policy through controlled deletion with an appropriate backup decision.

Before schema changes, create a database dump and an independent storage-object backup. Supabase database backups do not include object bytes. Free-plan projects need their own exports; paid-plan backup/PITR availability and retention must be verified in the actual project. No automated backup has been activated here. [Supabase backup documentation](https://supabase.com/docs/guides/platform/backups)

Restore into an isolated project first, restore storage paths with the same IDs, apply environment settings, and run role/read/write checks before switching traffic. Keep a previous deployment available for application rollback. For this initial migration, rollback should restore the pre-migration database snapshot; do not drop populated production tables to simulate a rollback. Later schema changes should use forward-compatible migrations and explicit reversal plans.
