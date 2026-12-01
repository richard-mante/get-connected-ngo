const encoder = new TextEncoder();

function encode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function hex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return hex(new Uint8Array(digest));
}

async function hmac(key: Uint8Array | string, value: string): Promise<Uint8Array> {
  const rawKey = typeof key === "string" ? encoder.encode(key) : key;
  const imported = await crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", imported, encoder.encode(value));
  return new Uint8Array(signature);
}

type PresignR2PutOptions = {
  accountId: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  key: string;
  contentType: string;
  expiresIn?: number;
};

/**
 * Create a short-lived S3 Signature Version 4 presigned PUT URL for Cloudflare R2.
 * Only the exact object key and Content-Type supplied by the server are authorized.
 */
export async function presignR2Put({
  accountId,
  bucket,
  accessKeyId,
  secretAccessKey,
  key,
  contentType,
  expiresIn = 600,
}: PresignR2PutOptions): Promise<string> {
  if (!accountId || !bucket || !accessKeyId || !secretAccessKey) {
    throw new Error("R2 S3 signing credentials are not configured");
  }
  if (!Number.isInteger(expiresIn) || expiresIn < 1 || expiresIn > 604800) {
    throw new Error("Invalid presigned URL expiry");
  }

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encode(bucket)}/${key.split("/").map(encode).join("/")}`;
  const scope = `${dateStamp}/auto/s3/aws4_request`;

  const query: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${accessKeyId}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresIn),
    "X-Amz-SignedHeaders": "content-type;host",
    "X-Amz-Content-Sha256": "UNSIGNED-PAYLOAD",
  };
  const canonicalQuery = Object.entries(query)
    .map(([name, value]) => [encode(name), encode(value)] as const)
    .sort(([nameA, valueA], [nameB, valueB]) => {
      const nameOrder = nameA < nameB ? -1 : nameA > nameB ? 1 : 0;
      return nameOrder || (valueA < valueB ? -1 : valueA > valueB ? 1 : 0);
    })
    .map(([name, value]) => `${name}=${value}`)
    .join("&");

  const normalizedContentType = contentType.trim().replace(/\s+/g, " ");
  const canonicalHeaders = `content-type:${normalizedContentType}\nhost:${host}\n`;
  const canonicalRequest = [
    "PUT",
    canonicalUri,
    canonicalQuery,
    canonicalHeaders + "content-type;host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    await sha256(canonicalRequest),
  ].join("\n");

  const dateKey = await hmac(`AWS4${secretAccessKey}`, dateStamp);
  const regionKey = await hmac(dateKey, "auto");
  const serviceKey = await hmac(regionKey, "s3");
  const signingKey = await hmac(serviceKey, "aws4_request");
  const signature = hex(await hmac(signingKey, stringToSign));

  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}
