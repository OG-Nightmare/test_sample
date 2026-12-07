# Torque Unlimited deployment

Status: source implementation and local verification. No public deployment, Supabase project, payment plan, live enquiries, analytics or monitoring has been activated. The repository defaults to a clearly labelled demo. Production mode fails closed without configuration.

## Local operation

Use Node 22 or newer and the existing npm lockfile.

```sh
npm ci
npm run dev -- --port 5180
npm run build
npm run serve:production
npm run check:security
```

The production preview is `http://localhost:5183`; it runs server rendering and API routes. `vite preview` is only a static bundle preview and does not run the backend. Copy `.env.example` to a private environment file; Vite loads `.env.local`, while the local Node server needs server variables in its process environment. Never paste secrets into source files or a `VITE_` variable.

## Infrastructure and environment

1. Create separate Supabase projects for staging and production. Apply `DATABASE_SETUP.md`. Configure administrator invitations, MFA and recovery email delivery.
2. Choose a hosting plan that permits a commercial dealership. Vercel Hobby is restricted to personal, non-commercial use; choose an appropriate commercial plan and review usage charges. [Vercel plan terms](https://vercel.com/docs/plans/hobby)
3. Configure a Cloudflare Turnstile widget with only the intended hostname. Set public site key and server secret. Turnstile has a free offering; no other Cloudflare services are required. [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/)
4. Set `VITE_DATA_MODE=production`, matching public/server Supabase URL and anon keys, server-only service-role key, `SITE_URL` and matching `VITE_SITE_URL`, and a random secret of at least 32 characters for `RATE_LIMIT_SECRET`. Use the canonical HTTPS origin without a trailing slash.
5. Keep `BUSINESS_VERIFIED` and `VITE_BUSINESS_VERIFIED` false until the owner verifies the address, phone, WhatsApp, operating hours, services, privacy text and genuine inventory. Rating is not included in structured data.
6. Build command: `npm run build`. Output: `dist`. Vercel functions in `api/` provide SSR, enquiries, image processing/delivery, sitemap and robots. `server-render/` is generated during build and included with the page function. Deploy previews to the staging database, never production customer data.
7. Verify the Vercel routing configuration on a protected preview: `/`, `/inventory`, a direct motorcycle URL, `/admin`, `/privacy`, `/robots.txt`, `/sitemap.xml`, and an unknown route returning HTTP 404. Verify POST endpoints are routed to functions, not the HTML fallback.
8. Only after owner approval, configure the custom domain using the exact DNS records shown by the hosting dashboard. Verify apex/WWW redirect, certificate issuance and HTTPS redirects. Then add HSTS, initially a short `max-age`; increase after all required subdomains support HTTPS. HSTS is intentionally not asserted for an unverified domain.

`VERCEL_ENV` is platform-provided. Preview/demo responses are `noindex`, and preview robots disallows crawling. Production indexing requires both verified business settings and production data mode. Admin and showcase demonstration pages remain excluded. Public listing metadata and the sitemap are generated from published database records; sold records retain their URLs. Archived/unpublished records return 404 after the short cache window.

## Security and caching

The CSP permits self-hosted scripts, Turnstile and optional Google Analytics; it does not allow arbitrary inline JavaScript. Inline CSS is required by GSAP and React styles. Supabase domains are allowed for connections. Tighten wildcard Supabase hosts to the chosen project hostname before launch. Google Maps uses outbound links, not an embedded tracking frame.

Hashed JS/CSS/fonts are immutable for one year. Unhashed optimized artwork uses one-day caching. Public HTML and inventory images use short CDN caching; authenticated image responses and all mutation responses are `no-store`. The hosting CDN handles gzip/Brotli. No service worker caches private records.

Authentication tokens use tab-scoped sessionStorage through Supabase; inventory and enquiries are never persisted in browser storage in production. Require short session limits and inactivity controls supported by the selected Supabase plan. The application handles sign-out and invalid sessions, but a provider-level hard session lifetime must be configured and tested.

## Optional integrations and recurring costs

Analytics is disabled without `VITE_GA_ID` and requires visitor consent. Monitoring is disabled unless both `VITE_MONITORING_ENABLED=true` and a server HTTPS webhook are configured. Only fixed event/error categories are transmitted. No customer fields or token values are sent. Verify the receiving integration and retention policy before activation.

Budget for commercial hosting, database/storage/egress, the domain, transactional authentication email and optional backups/PITR or monitoring. No paid provider was connected. Plan limits and prices must be checked in the owner's account before purchase. Search Console domain verification and Google Business Profile connection require the owner's authorization; submit the live sitemap after approval.

## Launch gates

- Configure and test Supabase Auth, RLS and Storage against the live staging APIs; local SQL tests are not a substitute.
- Verify administrator MFA, password reset delivery, expiration/logout and denied non-admin access.
- Test real upload, replacement, deletion, publication, enquiry submission and cross-device refresh in staging.
- Approve inventory authenticity, commercial rights to every image/model, contact details and privacy/retention wording.
- Test on budget and mid-range Android hardware; none was available in this workspace.
- Review `PERFORMANCE_REPORT.md`, run the protected deployment audit and verify CDN/HTTPS headers.
- Back up database AND storage objects, complete a recovery drill, then obtain explicit publication approval.

See `OWNER_GUIDE.md` for daily workflows and recovery. These gates remain open until actual owner configuration is supplied.
