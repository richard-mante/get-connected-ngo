export interface Env {
 DB:D1Database;
 MEDIA:R2Bucket;
 ACCESS_TEAM_DOMAIN:string;
 ACCESS_AUD:string;
 ALLOWED_ORIGINS:string;
 RATE_LIMIT_SECRET:string;
 ADMIN_BOOTSTRAP_EMAILS?:string;
 TURNSTILE_SECRET_KEY?:string;
 R2_ACCOUNT_ID:string;
 R2_BUCKET_NAME:string;
 R2_ACCESS_KEY_ID:string;
 R2_SECRET_ACCESS_KEY:string;
 APP_ENV?:string;
}