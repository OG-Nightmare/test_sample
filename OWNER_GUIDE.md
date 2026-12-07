# Owner operation guide

The current preview is a demonstration. Production services remain inactive until the setup and launch gates in `DEPLOYMENT.md` are completed.

## Inventory

Sign in at `/admin` with your invited account and authenticator. Create a motorcycle, complete its specifications and condition/documentation notes, and save an unpublished draft. Upload photographs by dropping files or selecting multiple images. Use **Make primary**, **Move left/right** and **Remove** to manage the gallery. To replace a photograph, upload its replacement, put it in the intended position and remove the old image. Upload failures retain a retry control; wait for completion before saving.

Review the details against the real motorcycle, confirm image rights, and check **Published**. Set availability to Available, Reserved or Sold as appropriate. Sold listings retain their detail links. Featured status controls featured selection where used. The public collection refreshes on focus and at one-minute intervals; cached HTML/images may take about 30–60 seconds to reflect a change.

Deleting a production motorcycle archives it. Use **View archive & activity** to restore an unpublished draft. Image deletion requires a backup to recover. Keep original photographs in an owner-controlled archive.

## Enquiries and appointments

The Enquiries tab shows the newest 50 records. Use **Load older enquiries** for earlier pages. Change status to New, Contacted, Follow-up or Closed. Callback/appointment requests also create an appointment record; scheduling remains a conversation with the customer, not an automatic booking confirmation. Do not promise an appointment until the showroom confirms it.

Export enquiries only to a private device, and store them securely. Establish a retention/deletion policy before launch. WhatsApp links open a prepared message containing the motorcycle and listing link; the customer chooses whether to send it. No automatic WhatsApp or email marketing is configured.

## Settings and access

Update approved contact information in Settings. The website does not verify business claims itself. Ratings must be checked before display; no review schema is fabricated. The sell-your-bike service remains disabled on the production endpoint until explicitly confirmed in server configuration.

Use **Log out** on shared devices. A closed tab clears tab-scoped session storage. Request a reset from the sign-in page if needed. The owner manages invitations and role removal in Supabase; there is no public registration or self-assigned administrator role.

## Backups and incidents

Export inventory before major changes. Keep a database backup and a separate storage-object backup; provider backups must be configured and verified, not assumed. Test recovery into staging periodically. If a credential is exposed, revoke/rotate it through the provider, replace the environment variable and redeploy. If a release fails, roll back the application deployment and verify database compatibility before restoring data.

The visual-quality control offers Auto, High, Balanced and Lite. All retain the six-bike composition and tachometer. Reduced-motion preferences pause automatic presentation; visitors can still select bikes manually. The current artwork is illustrative AI-generated concept art, not actual stock photography.
