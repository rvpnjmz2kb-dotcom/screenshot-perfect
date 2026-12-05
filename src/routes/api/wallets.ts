import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import { ed25519 } from "@noble/curves/ed25519.js";
import { keccak_256 } from "@noble/hashes/sha3.js";
import { ripemd160 } from "@noble/hashes/legacy.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { base58, base64, bech32, hex } from "@scure/base";

type Network = "BTC" | "ETH" | "USDT-ERC20" | "USDT-TRC20" | "SOL";
const NETWORKS: Record<Network, string> = {
  BTC: "BTC", ETH: "ETH", "USDT-ERC20": "USDT", "USDT-TRC20": "USDT", SOL: "SOL",
};
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing server environment variable: ${name}`);
  return value;
}
function adminClient() {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
async function authorize(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw Object.assign(new Error("Sign in required"), { status: 401 });
  const url = env("SUPABASE_URL");
  const anon = env("SUPABASE_PUBLISHABLE_KEY");
  const authClient = createClient(url, anon, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) throw Object.assign(new Error("Invalid or expired session"), { status: 401 });
  const allowed = (process.env.KYVEN_ADMIN_USER_IDS ?? "").split(",").map(v => v.trim()).filter(Boolean);
  if (!allowed.includes(data.user.id) && data.user.app_metadata?.role !== "admin") {
    throw Object.assign(new Error("Admin access required"), { status: 403 });
  }
  return { userId: data.user.id, db: adminClient() };
}
function randomBytes(n: number) { const b = new Uint8Array(n); crypto.getRandomValues(b); return b; }
function walletKey(network: Network) {
  if (network === "SOL") {
    const { secretKey, publicKey } = ed25519.keygen();
    return { address: base58.encode(publicKey), privateKey: base58.encode(new Uint8Array([...secretKey, ...publicKey])), keyFormat: "base58-solana-64-byte-secret-key" };
  }
  const privateKey = secp256k1.utils.randomSecretKey();
  const publicKey = secp256k1.getPublicKey(privateKey, false).slice(1);
  if (network === "BTC") {
    const compressed = secp256k1.getPublicKey(privateKey, true);
    const witness = ripemd160(sha256(compressed));
    return { address: bech32.encode("bc", [0, ...bech32.toWords(witness)]), privateKey: hex.encode(privateKey), keyFormat: "hex-secp256k1-private-key" };
  }
  const digest = keccak_256(publicKey);
  if (network === "ETH" || network === "USDT-ERC20") return { address: "0x" + hex.encode(digest.slice(-20)), privateKey: hex.encode(privateKey), keyFormat: "hex-secp256k1-private-key" };
  const payload = new Uint8Array([0x41, ...digest.slice(-20)]);
  const checksum = sha256(sha256(payload)).slice(0, 4);
  return { address: base58.encode(new Uint8Array([...payload, ...checksum])), privateKey: hex.encode(privateKey), keyFormat: "hex-secp256k1-private-key" };
}
async function encrypt(value: string) {
  const raw = base64.decode(env("KYVEN_WALLET_ENCRYPTION_KEY"));
  if (raw.length !== 32) throw new Error("KYVEN_WALLET_ENCRYPTION_KEY must decode to 32 bytes");
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
  const iv = randomBytes(12);
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(value));
  return { encrypted_private_key: base64.encode(new Uint8Array(ciphertext)), encryption_iv: base64.encode(iv) };
}
async function decrypt(value: string, ivText: string) {
  const raw = base64.decode(env("KYVEN_WALLET_ENCRYPTION_KEY"));
  if (raw.length !== 32) throw new Error("KYVEN_WALLET_ENCRYPTION_KEY must decode to 32 bytes");
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: base64.decode(ivText) }, key, base64.decode(value));
  return new TextDecoder().decode(plain);
}
async function log(db: ReturnType<typeof adminClient>, actor: string, walletId: string | null, action: string, network?: string, address?: string) {
  const { error } = await db.from("kyven_wallet_audit_logs").insert({ actor_user_id: actor, wallet_id: walletId, action, network: network ?? null, address: address ?? null });
  if (error) throw error;
}
async function createWallet(db: ReturnType<typeof adminClient>, actor: string, userId: string, network: Network) {
  if (!(network in NETWORKS)) throw new Error("Unsupported network");
  const { data: user, error: userError } = await db.auth.admin.getUserById(userId);
  if (userError || !user.user) throw new Error("User not found");
  const { data: existing, error: findError } = await db.from("kyven_wallets").select("id,address,status").eq("user_id", userId).eq("network", network).eq("status", "active").maybeSingle();
  if (findError) throw findError;
  if (existing) return { created: false, wallet: existing };
  const generated = walletKey(network);
  const encrypted = await encrypt(generated.privateKey);
  const { data: wallet, error } = await db.from("kyven_wallets").insert({
    user_id: userId, user_email: user.user.email ?? null,
    user_name: String(user.user.user_metadata?.full_name ?? user.user.user_metadata?.name ?? user.user.email ?? "User"),
    asset: NETWORKS[network], network, address: generated.address, ...encrypted,
    key_format: generated.keyFormat, status: "active",
  }).select("id,user_id,user_email,user_name,asset,network,address,key_format,status,created_at,rotated_at,last_key_accessed_at").single();
  if (error) throw error;
  await log(db, actor, wallet.id, "wallet_created", network, wallet.address);
  return { created: true, wallet };
}
async function handle(request: Request, method: "GET" | "POST") {
  try {
    const { userId: actor, db } = await authorize(request);
    if (method === "GET") {
      const [u, w] = await Promise.all([
        db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
        db.from("kyven_wallets").select("id,user_id,user_email,user_name,asset,network,address,key_format,status,created_at,rotated_at,last_key_accessed_at").order("created_at", { ascending: false }),
      ]);
      if (u.error) throw u.error;
      if (w.error) throw w.error;
      return json({ users: u.data.users.map(user => ({ id: user.id, email: user.email ?? "", name: String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? user.email ?? "User") })), wallets: w.data });
    }
    const body = await request.json() as Record<string, unknown>;
    const action = String(body.action ?? "");
    if (action === "create") {
      const network = String(body.network ?? "") as Network;
      if (!body.userId || !(network in NETWORKS)) return json({ error: "Valid userId and network are required" }, 400);
      const result = await createWallet(db, actor, String(body.userId), network);
      return json(result, result.created ? 201 : 200);
    }
    if (action === "ensure-user") {
      const results = [];
      for (const network of Object.keys(NETWORKS) as Network[]) results.push(await createWallet(db, actor, String(body.userId ?? ""), network));
      return json({ results });
    }
    const walletId = String(body.walletId ?? "");
    if (action === "reveal") {
      const { data: wallet, error } = await db.from("kyven_wallets").select("id,network,address,encrypted_private_key,encryption_iv,key_format").eq("id", walletId).single();
      if (error || !wallet) return json({ error: "Wallet not found" }, 404);
      const privateKey = await decrypt(wallet.encrypted_private_key, wallet.encryption_iv);
      await db.from("kyven_wallets").update({ last_key_accessed_at: new Date().toISOString() }).eq("id", walletId);
      await log(db, actor, walletId, "private_key_revealed", wallet.network, wallet.address);
      return json({ walletId, network: wallet.network, address: wallet.address, privateKey, keyFormat: wallet.key_format });
    }
    if (action === "rotate") {
      const { data: current, error } = await db.from("kyven_wallets").select("id,user_id,network").eq("id", walletId).eq("status", "active").single();
      if (error || !current) return json({ error: "Active wallet not found" }, 404);
      const { error: updateError } = await db.from("kyven_wallets").update({ status: "rotated", rotated_at: new Date().toISOString() }).eq("id", walletId);
      if (updateError) throw updateError;
      const result = await createWallet(db, actor, current.user_id, current.network as Network);
      await log(db, actor, walletId, "wallet_rotated", current.network);
      return json(result, 201);
    }
    if (action === "audit") {
      const { data, error } = await db.from("kyven_wallet_audit_logs").select("id,wallet_id,actor_user_id,action,network,address,created_at,metadata").eq("wallet_id", walletId).order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return json({ logs: data });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    const status = Number((error as { status?: number })?.status ?? 500);
    if (status >= 400 && status < 500) return json({ error: (error as Error).message }, status);
    console.error("Kyven wallet API error", error);
    return json({ error: error instanceof Error ? error.message : "Wallet operation failed" }, 500);
  }
}
export const Route = createFileRoute("/api/wallets")({
  server: { handlers: {
    GET: ({ request }) => handle(request, "GET"),
    POST: ({ request }) => handle(request, "POST"),
  } },
});
