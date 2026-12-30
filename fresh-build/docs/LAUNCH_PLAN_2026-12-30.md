# Launch plan

Written 30 December 2026. Work from top to bottom. A step may start only when the ones above it in the same stage are done, except stage 1, which can run alongside stages 2 and 3.

**Who does it**

- **You**: only you can do it (your accounts, passwords, money or a masjid decision).
- **Claude**: Claude can do it on this Mac once you say so.
- **Both**: Claude prepares it, you approve or run it.

**Two launches, not one.** The public address, `https://masjid-e-mamoor-2.vercel.app`, uses the **test** database today. Stage 2 repairs that for phone testing. Real donations start only in stage 6, on a separate **production** database.

## Where things stand

| Item | State on 30 December |
| ---- | -------------------- |
| Fixes from this check (monthly payments, daily job, security) | Finished on this Mac, not committed |
| Test database (`mjcuxvcmebmhvqqzcshm`) | Offline. Its address does not exist, most likely because the free plan paused it |
| Production database (`ifyluztozjetusholoaw`) | Offline, recorded as paused. Has 33 of 42 migrations and no real data |
| Live website | Opens, but nobody can sign in |
| Board approvals, bank details, payment QR | Not received |

## Stage 1: Masjid decisions (start now)

These take the longest and nothing technical can replace them. Drafts already exist.

| # | Step | Who |
| - | ---- | --- |
| 1.1 | Take `BOARD_POLICY_DECISION_RECORD_2026-10-24.md` to the full Board. Get a recorded decision on each: donor consent wording, receipt fields, salary visibility, how long data is kept, and a privacy contact | You |
| 1.2 | Send the Treasurer the message in `LIVE_PAYMENT_DETAILS_HANDOFF_2026-10-24.md`. Get the official payee name, bank or UPI details and payment QR from the bank | You |
| 1.3 | Have the Treasurer and a second authorized person check those details, and each opening balance, against official records | You |
| 1.4 | Get the masjid's exact latitude and longitude, for meeting check-in | You |
| 1.5 | Choose who will be System Admin, President, Treasurer and the other roles. Choose **two** System Admins (see 2.2) | You |
| 1.6 | Decide on a paid database plan for production (recommended, see 4.1) | You |

**Without 1.1, these stay off:** enrolling monthly donors and their payments, finance reports, public receipt lookup and showing salaries to members. One-time donations, expenses, advances, tasks, meetings and announcements do not depend on it.

## Stage 2: Repair the test site

| # | Step | Who |
| - | ---- | --- |
| 2.1 | In the Supabase dashboard, open the project `masjid-e-mamoor-2-staging-20261027` and choose **Resume project**. Supabase allows this for up to a year after a pause | You |
| 2.2 | Sign in as `sys.admin`. If the password is lost it needs an operator reset, because it is the only System Admin and no one else can reset it in the app. Once in, add a second System Admin | Both |
| 2.3 | Commit the fixes to a new branch. Do not merge yet | Claude |
| 2.4 | Back up the test database, then add the one new migration (commands below) | Both |
| 2.5 | In Vercel → project → Settings → Environment Variables, add `CRON_SECRET` for **Production**: 32 or more random letters and digits | You |
| 2.6 | Push the branch, open a pull request, wait for both GitHub checks to pass, then merge. **Merging to `main` deploys the live site** | Both |
| 2.7 | Check that the home page shows announcements (or "none yet") and that you can sign in | Both |
| 2.8 | The next day after 11:30 India time, check in Vercel → Cron Jobs that the daily job ran | You |

The database must be updated (2.4) before the website (2.6). The old website works with the new database, but the new **Open a month** button does not work with the old one.

Commands for 2.4, run one at a time from `fresh-build/backend`. The first two ask you to sign in and for the database password; type them yourself.

```bash
supabase login
```

```bash
supabase link --project-ref mjcuxvcmebmhvqqzcshm
```

Save the backup outside the project, because this repository is public:

```bash
supabase db dump --linked --data-only --use-copy -f "$HOME/masjid-staging-before-20261230.sql"
```

The next command must list only `20261230120000_open_monthly_period.sql`. If it lists anything else, stop.

```bash
supabase db push --linked --dry-run
```

```bash
supabase db push --linked
```

The free plan pauses again after about a week with little use, so sign in at least every few days while testing.

## Stage 3: Phone test

| # | Step | Who |
| - | ---- | --- |
| 3.1 | Follow the setup section of `ground-test-guide.html`: President, Treasurer, Vice President, Member, a test cash box and a test check-in place | You |
| 3.2 | Test on 3 or 4 real phones, at least one an iPhone, using each role's checklist. Made-up names and amounts only | You |
| 3.3 | On each phone, turn on airplane mode and check that the "No connection" page appears. This could not be checked in the test browser | You |
| 3.4 | Check in to a meeting at the masjid from about 80 m and about 120 m away | You |
| 3.5 | Fix what testers find, then repeat 2.6 and 2.7 | Claude |

**Go on when** every checklist is complete and the cash box matches the amount in the guide (₹9,750).

## Stage 4: Prepare the real database

| # | Step | Who |
| - | ---- | --- |
| 4.1 | Resume `masjid-e-mamoor-2-production` and move it to a paid plan. Supabase lists Pro from $25 a month: it is not paused and has 7 days of daily backups. The free plan has no automatic backups and pauses, which is not safe for real donation records | You |
| 4.2 | Repair its migration history. The 33 migrations are there under different version numbers, so a plain push would try to run them all again. Then a dry run must list exactly the 9 newer ones | Both |
| 4.3 | Push those 9 migrations and run all 21 database test files while it is still empty | Both |
| 4.4 | In Supabase → Authentication, check that public sign-up and anonymous sign-in are **off** and the minimum password length is 12. The project's config file sets these only for local use | You |
| 4.5 | Create the first System Admin with `backend/scripts/bootstrap_system_admin.py`. It writes a temporary password to a private file. Sign in, change it, delete the file | Both |
| 4.6 | Take a backup, restore it into an empty local database and compare the record counts. Supabase database backups do not include stored files such as the payment QR image, so keep the original safely | Both |

## Stage 5: Switch the website to the real database

Do this in one sitting, when nobody is testing. After it, the public address holds real records and the test version has no public address.

| # | Step | Who |
| - | ---- | --- |
| 5.1 | In Vercel, set these for **Production** only: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Use a new secret key made for this purpose, and never paste it into a chat | You |
| 5.2 | Keep the test values on **Preview** only, and check that no test key remains on Production | You |
| 5.3 | Redeploy **without the build cache**. The database address is built into the pages and their security headers, so changing the settings alone is not enough | You |
| 5.4 | Check that the site now talks only to the production database, then sign in as System Admin | Both |
| 5.5 | Tell testers their test accounts no longer work there | You |

## Stage 6: Real setup and opening day

| # | Step | Who |
| - | ---- | --- |
| 6.1 | System Admin: add the second System Admin and the President, and set the masjid's check-in location | You |
| 6.2 | President: add the Treasurer and the other people. Give each temporary password in person or by phone | President |
| 6.3 | President: create the real cash and bank accounts. Treasurer: submit each opening balance. President: verify each one | Both people |
| 6.4 | President: upload the official payment QR. Scan it with a phone first and check the payee name | President |
| 6.5 | Switch on only what the Board approved, using its exact wording (table below) | Both |
| 6.6 | Make one small real payment and follow it from the bank statement to the verified donation, receipt and balance | Treasurer |
| 6.7 | Go or no-go: every box in the checklist below is ticked | You |
| 6.8 | Give people the address and the install steps | You |

| Feature | How it is switched on, after approval |
| ------- | ------------------------------------- |
| Monthly donor enrollment | Record the approved consent version in the database **and** set `APPROVED_DONOR_CONSENT_VERSION` to the same text in Vercel, then redeploy |
| Finance reports | `REPORT_EXPORTS_APPROVED=true` in Vercel, then redeploy |
| Public receipt lookup | `PUBLIC_RECEIPT_LOOKUP_APPROVED=true` in Vercel, then redeploy |
| Salaries visible to members | A setting in the production database |

### Go or no-go

- [ ] Phone test finished with no open money or sign-in problem
- [ ] Production has all 42 migrations and passed its tests while empty
- [ ] A backup was restored successfully
- [ ] Two System Admins can both sign in
- [ ] Two people checked the bank details, QR and opening balances
- [ ] The small real payment matches the bank, the receipt and the balance
- [ ] Every Board-controlled feature is either approved in the minutes or still off
- [ ] One named person will look at problems in the first month

## Stage 7: The first month

- **Every day for a week:** check that the daily job ran and that the Treasurer's list has nothing stuck.
- **Every week:** compare the app's balances with the bank and the cash box. Keep the masjid's present written records going until one full month agrees.
- **First Friday of each month:** the daily job prepares the monthly requests between 10:30 and 11:30 India time. Volunteers then send them from their own WhatsApp. If it did not run, the Treasurer uses Payment references → **Open a month**.
- **If a website release goes wrong:** use Vercel's rollback to the previous deployment. Do not try to roll back the database; correct mistakes in money records inside the app, so the history is kept.

## Decide separately

- **This Friday, 1 January, is a first Friday.** It affects no one while monthly enrollment is off.
- **The GitHub repository is public.** It holds no passwords or keys that this check could find, but its documents name masjid members and describe the setup. Making it private in GitHub → Settings is recommended.
- **Vercel's free plan:** the plan pages read on 30 December do not say whether a site that asks for donations is allowed. Check Vercel's terms, or ask them, before stage 5.
- **Not part of this launch:** the Android app, automatic WhatsApp messages, phone notifications, and one-hour meeting reminders (these need a job that runs every few minutes).
