# Going open source: server rollout and Founding Sponsors

Stroke is free and open source (Apache-2.0). This is the order to roll it out
in, and how to invite past buyers to be listed as Founding Sponsors. Nothing
here sends email or touches production until you run it.

## 1. Deploy the server first

`pnpm deploy` applies migration `0022_founding_sponsors` and ships:

- `/api/me` signs a lifetime entitlement for every account, so 3.x apps unlock
  fully, including on computers that go offline later.
- `/api/license/trial` (2.x) returns a trial that never ends.
- Sync, scheduled backups and shares no longer check for a paid license.
- `/api/telemetry` accepts events and drops them.

Deploy this before the open-source app release, so older installs unlock first.

## 2. Stop charging

Dodo should sell one thing only: **Sponsor Stroke**.

- Cancel every active subscription.
- Archive the "Stroke License" and "Stroke Team" products.
- Keep "Sponsor Stroke", and set `DODO_SPONSOR_PRODUCT_ID` to it.
- `DODO_PRODUCT_ID` and `DODO_TEAM_PRODUCT_ID` can be deleted from the
  Worker's secrets; nothing needs them now.

The server already refuses license checkout (the plugin offers no products
and its checkout endpoints answer 410), so even an old page can't charge
anyone. Webhooks stay on for sponsor payments and for refunds of old orders.

## 3. Invite past buyers

All calls need `Authorization: Bearer $LICENSE_ADMIN_SECRET`.

```sh
API=https://stroke.click/api/admin/founding
AUTH="Authorization: Bearer $LICENSE_ADMIN_SECRET"

# Add every buyer: a succeeded, non-zero, unrefunded payment. Safe to repeat.
curl -sX POST $API -H "$AUTH" -d '{"action":"seed"}'

# Dry run: who the next batch would go to, and how many are waiting.
curl -sX POST $API -H "$AUTH" -d '{"action":"invite"}'

# Send the next batch (40 at most per call). Repeat until "remaining" is 0.
curl -sX POST $API -H "$AUTH" -d '{"action":"invite","confirm":"send"}'

# Progress by status.
curl -s $API -H "$AUTH"
```

Each person gets the invite once: `invited_at` is set as it is sent, and a
failed send is retried by the next call.

Send yourself one first: insert a row for your own email into
`founding_sponsors` (any 43-character base64url token), then run the batch
with `"limit":1` before seeding.

## 4. Remind, two weeks later

```sh
curl -sX POST $API -H "$AUTH" -d '{"action":"remind"}'                    # dry run
curl -sX POST $API -H "$AUTH" -d '{"action":"remind","confirm":"send"}'
```

Only people who were invited at least 14 days ago and haven't answered get
the reminder, once. Nobody gets a third email.

## 5. Put the names in the app

```sh
curl -sX POST $API -H "$AUTH" -d '{"action":"export"}' > ../stroke/src/lib/sponsors.json
```

The About window lists them. /sponsors reads the table directly, so the site
updates as people answer.

## Later

- Drop the telemetry tables (`0009_telemetry`) and `src/lib/telemetry`, and
  the trial tables (`device_trials`, `user_trials`, `account_trials`) once no
  supported app version reads them.
