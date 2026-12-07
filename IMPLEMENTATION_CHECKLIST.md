# Engineering audit and preservation checklist

Baseline: React 19, Vite 6, TypeScript, manual pathname routing inside React Router; GSAP + ScrollTrigger; plain CSS. No Tailwind, Lenis or React Three Fiber. Eight fictional listings, enquiries and settings were persisted in localStorage. Admin had no authentication. Comparison uses local preferences. One unused procedural Three.js wheel exists; the approved six-bike stage uses layered cutouts and CSS/GSAP, not GLB motorcycle models.

Baseline build: 418.04 KB JS / 141.28 KB gzip; 128.50 KB CSS / 33.38 KB gzip. Atlas 2,581,507 bytes. Fonts imported all language subsets and WOFF fallbacks. Baseline screenshots and repeated Lighthouse reports: `artifacts/baseline/`.

Implementation order:
- Preserve and verify hero, tachometer, controls, collection, garage and detail routes.
- Optimize raster assets with a repeatable pipeline, fonts, route loading and adaptive effects.
- Separate demo and production data; fail closed when production configuration is absent.
- Add SQL migrations, restrictive RLS, administrator MFA, controlled enquiry and image endpoints.
- Preserve dashboard workflows; add explicit import/export, archive/recovery and validated uploads.
- Add SEO rendering, security headers, accessible navigation/forms, opt-in analytics.
- Run production build, browser/security regressions and repeated performance measurements.
- Document configuration, costs, recovery, owner approvals and tests needing live credentials.

No public deployment or paid-service connection is authorized by this brief. No private local data or demonstration records will be uploaded automatically.
