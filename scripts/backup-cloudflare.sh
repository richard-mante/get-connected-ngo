#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "${R2_ACCOUNT_ID:?Set R2_ACCOUNT_ID}"
: "${R2_BUCKET_NAME:?Set R2_BUCKET_NAME}"
: "${R2_ACCESS_KEY_ID:?Set R2_ACCESS_KEY_ID}"
: "${R2_SECRET_ACCESS_KEY:?Set R2_SECRET_ACCESS_KEY}"
: "${AGE_RECIPIENT:?Set AGE_RECIPIENT to your age public recipient key}"

for command in pnpm aws age tar; do
  command -v "$command" >/dev/null 2>&1 || {
    printf 'Missing required command: %s\n' "$command" >&2
    exit 1
  }
done

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
api_dir="$repo_root/apps/api"
backup_root="${BACKUP_DIR:-$HOME/backups/get-connected}"
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$backup_root"
chmod 700 "$backup_root"
work_dir="$(mktemp -d "$backup_root/.work.XXXXXX")"
archive="$backup_root/get-connected-$timestamp.tar.gz"
encrypted="$archive.age"

cleanup() {
  rm -rf "$work_dir"
  if [[ -f "$archive" ]]; then rm -f "$archive"; fi
  if [[ -f "$encrypted" ]]; then rm -f "$encrypted"; fi
}
trap cleanup EXIT

mkdir -p "$work_dir/media"
export AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY"
export AWS_DEFAULT_REGION="${AWS_DEFAULT_REGION:-auto}"

printf 'Exporting remote D1 database…\n'
(
  cd "$api_dir"
  pnpm exec wrangler d1 export get-connected --remote --output="$work_dir/d1.sql" --config "$api_dir/wrangler.jsonc"
)

printf 'Downloading R2 media objects…\n'
aws s3 sync "s3://$R2_BUCKET_NAME" "$work_dir/media" \
  --endpoint-url "https://$R2_ACCOUNT_ID.r2.cloudflarestorage.com" \
  --only-show-errors

if git -C "$repo_root" rev-parse HEAD > "$work_dir/source-commit.txt" 2>/dev/null; then
  :
else
  printf 'unknown\n' > "$work_dir/source-commit.txt"
fi
printf '%s\n' "$timestamp" > "$work_dir/backup-created-at-utc.txt"
printf '%s\n' "$R2_BUCKET_NAME" > "$work_dir/r2-bucket.txt"

printf 'Creating encrypted backup archive…\n'
tar -czf "$archive" -C "$work_dir" .
age --recipient "$AGE_RECIPIENT" --output "$encrypted" "$archive"
chmod 600 "$encrypted"
rm -f "$archive"
trap - EXIT
rm -rf "$work_dir"

printf 'Encrypted backup created: %s\n' "$encrypted"
printf 'Copy this encrypted artifact to independent off-site storage.\n'
