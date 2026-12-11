# Changelog

Version is `APP_VERSION` in `src/lib/version.ts`, shown beside the title in the app header.

## v0.10.0 (11 Dec 2026)
- Home: "Due in the next 90 days" shows the first 4 items with a "More (N) →" link to show the rest. Reminders copied from the Finance calendar now only appear within 30 days (other items keep 90), on Home and on asset pages, and are deleted automatically once their date has passed. Database change: reminders have a `source` column (`finance_calendar` for the copied ones) and the `due_soon` view returns it.

## v0.9.0 (10 Dec 2026)
- Suppliers: the add-supplier fields are now hidden behind a "+ Add" button (closes again after saving). Documents: the upload form is hidden behind "+ Upload". Bills, Policies, Jobs, Reminders and the job page sections already worked this way.
- Documents upload form now has an Asset dropdown (starts as the asset the page is filtered to), so uploaded documents show under the right asset. New document kind "inspection".

## v0.8.0 (10 Dec 2026)
- Bills: two new frequencies, "Twice yearly" (x2 a year) and "Monthly, 10 payments a year" (x10 a year). The bill holds the amount of one payment. The Sandhill service charge is now twice yearly (£687.75) and the Barbrook council tax is 10 monthly payments (£361.28 each, £3,612.82 a year; the real first payment is £363.82 and the rest £361.00). Database change: bill frequency check widened.
- Suppliers can be linked to one or more assets (new `supplier_properties` table). Each supplier card shows its assets with a "Change" tick list; existing suppliers were linked to the assets they have jobs on. Every asset page has a new "Suppliers" category, and supplier search results show their assets.
- Suppliers page: asset filter (All assets or one asset). A supplier added while an asset is chosen is linked to it.

## v0.7.1 (10 Dec 2026)
- Search: fixed a tapped result near the end of a list (e.g. the Railcard bill) not reaching the top of the screen. Blank space is now added under the list while an item is focused (`src/lib/useFocus.ts`).

## v0.7.0 (10 Dec 2026)
- Bills and subscriptions: new "Regular bills" and "One-off bills" tick boxes (both on by default) so either or both can be shown. The monthly/yearly total still counts every regular bill for the asset.
- Search: tapping a result now opens the right list with that item scrolled to the top and outlined (`?focus=<id>`, shared helper `src/lib/useFocus.ts`). Project and supplier results now open the Projects and Suppliers lists at the item. Reminders opens with completed ones shown when a result points at one.
- Servicing and checks is now separate from Jobs and projects on Barbrook. Jobs have a type (work, or service or check) set when adding a job and changeable on the job page. New Servicing and checks page: reminders coming up, and service jobs done. The boiler annual service was moved to type service. The car is unchanged.

## v0.6.1 (9 Dec 2026)
- Suppliers: each supplier's documents are now hidden behind a "Show N documents" button that expands the list in the card (and "Hide documents" to close it). `RelatedDocs` has a new `collapsible` option, used only here.

## v0.6.0 (9 Dec 2026)
- Organised by asset: Home shows "due in 90 days" (each item tagged with its asset) above a card per asset (Barbrook, Garden, Car, Rental Property, plus "+ Add asset"). An asset opens to category cards with counts (insurance, bills, jobs, appliances and warranties, reminders, documents, details), which open the existing lists filtered to that asset via `?asset=<id>`. Category set depends on the asset type (`src/lib/assetKinds.ts`).
- Search box in the header on every screen; results list policies, bills, jobs, projects, suppliers, items, documents (tap to open), reminders and assets, each tagged with its asset.
- New Reminders page (add, done, reopen, delete) and a Details page per asset (name, type, address, notes).
- Bottom menu is now Home, Docs, Suppliers; the old Jobs, Policies, Bills and Assets tabs are reached through each asset. The appliances page moved to `/items`.
- Jobs list now defaults to all jobs, not just open ones.
- Fix: editing a one-off bill no longer switches it to monthly.
- Migration `assets_by_property`: properties.kind now allows home, garden, vehicle, rental, other; Home renamed Barbrook, Verwood rental renamed Rental Property, Garden and Car added; the car's policy, road tax, reminder, service job and item, and the hedge and tree jobs, moved to Car and Garden; documents now take their asset from whatever they are linked to (trigger `trg_documents_set_property`); `due_soon` gained `property_id`.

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
