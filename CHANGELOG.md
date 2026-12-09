# Changelog

Version is `APP_VERSION` in `src/lib/version.ts`, shown beside the title in the app header.

## v0.5.1 (9 Dec 2026)
- Bills: can be linked to an asset (e.g. the car); shown on the bill as "for <asset>". Migration `bills_asset_link` (bills.asset_id); road tax linked to the Kia.

## v0.5.0 (8 Dec 2026)
- Assets: new tab listing each asset with its details, linked work and documents.
- Bottom menu is now two rows of four on phones.

## v0.4.1 (8 Dec 2026)
- Bills: added Home maintenance and Car maintenance to the category suggestions.

## v0.4.0 (8 Dec 2026)
- Related documents: bills, policies, jobs and suppliers now list their linked documents (tap to open) and have "+ Attach document" to upload one straight onto the item.
- Migration `documents_bill_link`: documents.bill_id; DRS invoice 12485 linked to its bill.
- Shared helpers in `src/lib/docs.ts` and `src/components/RelatedDocs.tsx`.

## v0.3.1 (7 Dec 2026)
- Bills: bills can now be one-off (no frequency); shown as "one-off" and left out of the yearly total.

## v0.3.0 (7 Dec 2026)
- Documents: new Docs tab (upload from phone, open via signed link, delete); documents can now arrive from email via the Drive inbox.
- Database migration `documents_email_ingest`: drive_file_id, migrated_at, original_filename, mime_type, issued_on, reference_number, source, source_ref (dedupe).
- `scripts/migrate-drive-documents.mjs` moves staged Drive files into the `household-docs` bucket.
- App version shown in the header; this changelog added.

## v0.2.0
- Policies (with Renewed button) and Bills screens.

## v0.1.0
- Auth, Home (due soon, project spend), Projects, Jobs, Job detail (quotes, variations, payments), Suppliers.
