const ITERATIONS = 200_000;

const toHex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");

async function hash(password: string, salt: string) {
  const encode = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encode.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const options = { name: "PBKDF2", hash: "SHA-256", salt: encode.encode(salt), iterations: ITERATIONS };
  return toHex(await crypto.subtle.deriveBits(options, key, 256));
}

/** Seed accounts are saved as "pbkdf2:salt:hash". Accounts made in the browser are saved as typed. */
export async function passwordMatches(saved: string, typed: string) {
  if (!saved.startsWith("pbkdf2:")) return saved === typed;
  const [, salt, expected] = saved.split(":");
  return (await hash(typed, salt)) === expected;
}
