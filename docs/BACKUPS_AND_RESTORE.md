# Cloudflare backup and restore runbook

This runbook covers the D1 database and R2 media bucket used by Get Connected. It is intentionally separate from deployment: backups must be stored independently of the production account and a restore must be tested before launch.

## Protection layers

1. **D1 Time Travel:** use Cloudflare's point-in-time restore capability for recent accidental changes. Cloudflare currently documents a 7-day retention window on Workers Free and 30 days on Workers Paid; verify the retention available to the actual account before relying on it.
2. **D1 export + R2 object copy:** create an encrypted, portable snapshot before migrations and on a regular schedule.
3. **Independent storage:** copy the encrypted snapshot outside the production R2 bucket/account. A backup kept only beside the live objects is not an independent backup.

## Create an encrypted snapshot

Prerequisites on the operator's machine:

- Node.js/pnpm and the repository dependencies installed.
- AWS CLI v2, configured for S3-compatible operations.
- [age](https://age-encryption.org/) installed.
- A private age identity stored securely; use its public recipient key for backups.
- Worker R2 credentials with list/get access to the media bucket.
- Cloudflare authentication for Wrangler and permission to export the D1 database.

Set the following environment variables in the shell. Do not commit them or put secret values in Wrangler vars:

- `R2_ACCOUNT_ID`
- `R2_BUCKET_NAME`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `AGE_RECIPIENT` — the public age recipient key, not the private identity.
- Optional: `BACKUP_DIR` — defaults to `$HOME/backups/get-connected`.

Run from the repository root:

```bash
bash scripts/backup-cloudflare.sh
```

The script exports the remote D1 database with Wrangler, downloads R2 objects through the S3-compatible endpoint, creates a compressed archive, encrypts it with age, and removes the temporary plaintext files. It does not upload the backup anywhere. Copy the resulting `.tar.gz.age` file to an independent, access-controlled backup location. Keep the age private identity separate from that location.

Run a snapshot at least daily once production submissions are being collected, and always before applying migrations or performing destructive media operations. Keep multiple dated snapshots according to the organization's approved retention policy.

## Restore drill

Do not test restore by overwriting production.

1. Obtain an encrypted snapshot from independent storage.
2. Decrypt it using the matching private age identity into a restricted temporary directory:

   ```bash
   age --decrypt --identity ~/.config/age/identity.txt --output /secure/restore.tar.gz /secure/get-connected-backup.tar.gz.age
   mkdir -p /secure/restore
   tar -xzf /secure/restore.tar.gz -C /secure/restore
   ```

3. Create a separate test D1 database and import the SQL export into that empty database. From `apps/api`, use Wrangler's `d1 create` and `d1 execute --remote --file` commands. Do not point the production Worker at the test database.
4. Create a separate test R2 bucket and upload the extracted `media/` directory to it using the R2 S3 endpoint. Keep the bucket name and account ID explicit in the test command.
5. Verify:
   - D1 tables and row counts are present, including CMS content, staff, enquiries and registrations.
   - Every media row's object key exists in the restored bucket.
   - Representative public images and private media files can be read.
   - The restored database can be queried by the Worker using a test configuration.
6. Record the restore date, snapshot timestamp, test database/bucket names, row counts, object counts and any failures. Delete test resources only after the result has been recorded and the team approves cleanup.

## Point-in-time D1 restore

For a recent accidental data change, inspect the available D1 bookmark/timestamp first:

```bash
pnpm --filter @get-connected/api exec wrangler d1 time-travel info get-connected
```

A production restore is destructive and changes the live database immediately. Before restoring:

- Stop or pause public submissions and admin writes.
- Take a fresh manual D1 export.
- Confirm the exact bookmark or timestamp and the affected time window.
- Obtain owner approval and notify the team.
- Restore, then verify record counts, CMS publication, staff access, enquiry/registration records and media references.
- Re-enable traffic only after the checks pass.

Example command (replace the timestamp with the verified restore point):

```bash
pnpm --filter @get-connected/api exec wrangler d1 time-travel restore get-connected --timestamp "YYYY-MM-DDTHH:MM:SSZ"
```

Cloudflare's Time Travel retention depends on the account plan. Do not assume a manual SQL export can be applied over an existing populated database safely; import it into a new empty database during a restore drill, or follow a reviewed production cutover plan. See the [official D1 Time Travel documentation](https://developers.cloudflare.com/d1/reference/time-travel/) and [D1 import/export guide](https://developers.cloudflare.com/d1/best-practices/import-export-data/).

## Operational gaps still requiring completion

- Configure the independent backup destination and access controls.
- Set the backup schedule and retention duration after organizational approval.
- Perform and document a full D1 + R2 restore drill.
- Confirm D1 Time Travel retention for the production Cloudflare account.
- Ensure backup encryption private keys are held separately from the backup files.
