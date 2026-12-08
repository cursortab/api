// hashIP returns HMAC-SHA256(key, ip). Without the key, the hash cannot be
// reversed by hashing every IPv4 address.
export async function hashIP(ip: string, key: string): Promise<string> {
  if (!key) {
    throw new Error("IP_HASH_KEY is not set");
  }
  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const hash = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(ip));
  return [...new Uint8Array(hash)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
