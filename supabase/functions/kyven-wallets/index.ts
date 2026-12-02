import { withSupabase } from "@supabase/server";
import { createClient } from "@supabase/supabase-js";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import { ed25519 } from "@noble/curves/ed25519.js";
import { keccak_256 } from "@noble/hashes/sha3.js";
import { ripemd160 } from "@noble/hashes/legacy.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { base58, base64, bech32, hex } from "@scure/base";

type Network = "BTC" | "ETH" | "USDT-ERC20" | "USDT-TRC20" | "SOL";

const NETWORKS: Record<Network, { asset: string; label: string }> = {
  BTC: { asset: "BTC", label: "Bitcoin" },
  ETH: { asset: "ETH", label: "Ethereum" },
  "USDT-ERC20": { asset: "USDT", label: "Tether • Ethereum (ERC-20)" },
  "USDT-TRC20": { asset: "USDT", label: "Tether • TRON (TRC-20)" },
  SOL: { asset: "SOL", label: "Solana" },
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function bytesToHex(bytes: Uint8Array) {
  return hex.encode(bytes);
}

function randomBytes(length: number) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

function ethAddress(privateKey: Uint8Array) {
  const publicKey = secp256k1.getPublicKey(privateKey, false).slice(1);
  return "0x" + bytesToHex(keccak_256(publicKey).slice(-20));
}

function bitcoinAddress(privateKey: Uint8Array) {
  const publicKey = secp256k1.getPublicKey(privateKey, true);
  const witnessProgram = ripemd160(sha256(publicKey));
  return bech32.encode("bc", [0, ...bech32.toWords(witnessProgram)]);
}

function tronAddress(privateKey: Uint8Array) {
  const publicKey = secp256k1.getPublicKey(privateKey, false).slice(1);
  const payload = new Uint8Array([0x41, ...keccak_256(publicKey).slice(-20)]);
  const checksum = sha256(sha256(payload)).slice(0, 4);
  return base58.encode(new Uint8Array([...payload, ...checksum]));
}

function generateWallet(network: Network) {
  if (network === "SOL") {
    const { secretKey, publicKey } = ed25519.keygen();
    const fullSecret = new Uint8Array([...secretKey, ...publicKey]);
    return {
      address: base58.encode(publicKey),
      privateKey: base58.encode(fullSecret),
      keyFormat: "base58-solana-64-byte-secret-key",
    };
  }

  const privateKey = secp256k1.utils.randomPrivateKey
    ? secp256k1.utils.randomPrivateKey()
    : randomBytes(32);

  if (network === "BTC") {
    return {
      address: bitcoinAddress(privateKey),
      privateKey: bytesToHex(privateKey),
      keyFormat: "hex-secp256k1-private-key",
    };
  }

  if (network === "ETH" || network === "USDT-ERC20") {
    return {
      address: ethAddress(privateKey),
      privateKey: bytesToHex(privateKey),
      keyFormat: "hex-secp256k1-private-key",
    };
  }

  return {
    address: tronAddress(privateKey),
    privateKey: bytesToHex(privateKey),
    keyFormat: "hex-secp256k1-private-key",
  };
}

function getEncryptionKey() {
  const raw = Deno.env.get("KYVEN_WALLET_ENCRYPTION_KEY");
  if (!raw) throw new Error("KYVEN_WALLET_ENCRYPTION_KEY is not configured");
  const key = base64.decode(raw);
  if (key.length !== 32) throw new Error("KYVEN_WALLET_ENCRYPTION_KEY must decode to 32 bytes");
  return crypto.subtle.importKey("raw", key, "AES-GCM", false, ["encrypt", "decrypt"]);
}

async function encryptSecret(secret: string) {
  const key = await getEncryptionKey();
  const iv = randomBytes(12);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(secret),
  );
  return {
    encrypted: base64.encode(new Uint8Array(ciphertext)),
    iv: base64.encode(iv),
  };
}

async function decryptSecret(encrypted: string, ivText: string) {
  const key = await getEncryptionKey();
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64.decode(ivText) },
    key,
    base64.decode(encrypted),
  );
  return new TextDecoder().decode(plaintext);
}

function adminIds() {
  return (Deno.env.get("KYVEN_ADMIN_USER_IDS") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

async function requireAdmin(ctx: { userClaims: Record<string, unknown> | null }) {
  const sub = String(ctx.userClaims?.sub ?? "");
  const appMetadata = (ctx.userClaims?.app_metadata ?? {}) as Record<string, unknown>;
  const configured = adminIds();
  const allowed = configured.includes(sub) || appMetadata.role === "admin";
  if (!allowed) throw new Response(JSON.stringify({ error: "Admin access required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  return sub;
}

async function adminClient() {
  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}") as Record<string, string>;
  const secretKey = secretKeys.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!secretKey) throw new Error("Supabase secret key is not configured");
  return createClient(Deno.env.get("SUPABASE_URL")!, secretKey);
}

async function audit(
  client: ReturnType<typeof createClient>,
  actorUserId: string,
  walletId: string | null,
  action: string,
  network: string | null,
  address: string | null,
  metadata: Record<string, unknown> = {},
) {
  await client.from("kyven_wallet_audit_logs").insert({
    actor_user_id: actorUserId,
    wallet_id: walletId,
    action,
    network,
    address,
    metadata,
  });
}

async function createWallet(
  client: ReturnType<typeof createClient>,
  actorUserId: string,
  input: { userId: string; network: Network },
) {
  const network = input.network;
  const networkInfo = NETWORKS[network];
  if (!networkInfo) throw new Error("Unsupported network");

  const { data: userResult, error: userError } = await client.auth.admin.getUserById(input.userId);
  if (userError || !userResult.user) throw new Error("User not found");

  const { data: existing } = await client
    .from("kyven_wallets")
    .select("id,address,status")
    .eq("user_id", input.userId)
    .eq("network", network)
    .eq("status", "active")
    .maybeSingle();

  if (existing) return { created: false, wallet: existing };

  const generated = generateWallet(network);
  const encrypted = await encryptSecret(generated.privateKey);

  const { data: wallet, error } = await client
    .from("kyven_wallets")
    .insert({
      user_id: input.userId,
      user_email: userResult.user.email ?? null,
      user_name: String(userResult.user.user_metadata?.full_name ?? userResult.user.user_metadata?.name ?? userResult.user.email ?? "User"),
      asset: networkInfo.asset,
      network,
      address: generated.address,
      encrypted_private_key: encrypted.encrypted,
      encryption_iv: encrypted.iv,
      key_format: generated.keyFormat,
      status: "active",
    })
    .select("id,user_id,user_email,user_name,asset,network,address,key_format,status,created_at,rotated_at,last_key_accessed_at")
    .single();

  if (error) throw new Error(error.message);

  await audit(client, actorUserId, wallet.id, "wallet_created", network, wallet.address);
  return { created: true, wallet };
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });

    try {
      const actorUserId = await requireAdmin(ctx);
      const client = await adminClient();

      if (req.method === "GET") {
        const [usersResponse, walletsResponse] = await Promise.all([
          client.auth.admin.listUsers({ page: 1, perPage: 1000 }),
          client.from("kyven_wallets")
            .select("id,user_id,user_email,user_name,asset,network,address,key_format,status,created_at,rotated_at,last_key_accessed_at")
            .order("created_at", { ascending: false }),
        ]);

        if (usersResponse.error) throw new Error(usersResponse.error.message);
        if (walletsResponse.error) throw new Error(walletsResponse.error.message);

        const users = usersResponse.data.users.map((user) => ({
          id: user.id,
          email: user.email ?? "",
          name: String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? user.email ?? "User"),
        }));

        return json({ users, wallets: walletsResponse.data });
      }

      if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

      const body = await req.json() as Record<string, unknown>;
      const action = String(body.action ?? "");

      if (action === "create") {
        const userId = String(body.userId ?? "");
        const network = String(body.network ?? "") as Network;
        if (!userId || !NETWORKS[network]) return json({ error: "userId and supported network are required" }, 400);
        const result = await createWallet(client, actorUserId, { userId, network });
        return json(result, result.created ? 201 : 200);
      }

      if (action === "ensure-user") {
        const userId = String(body.userId ?? "");
        if (!userId) return json({ error: "userId is required" }, 400);
        const results = [];
        for (const network of Object.keys(NETWORKS) as Network[]) {
          results.push(await createWallet(client, actorUserId, { userId, network }));
        }
        return json({ results });
      }

      if (action === "reveal") {
        const walletId = String(body.walletId ?? "");
        const { data: wallet, error } = await client
          .from("kyven_wallets")
          .select("id,network,address,encrypted_private_key,encryption_iv,key_format")
          .eq("id", walletId)
          .single();
        if (error || !wallet) return json({ error: "Wallet not found" }, 404);

        const privateKey = await decryptSecret(wallet.encrypted_private_key, wallet.encryption_iv);
        await client
          .from("kyven_wallets")
          .update({ last_key_accessed_at: new Date().toISOString() })
          .eq("id", wallet.id);
        await audit(client, actorUserId, wallet.id, "private_key_revealed", wallet.network, wallet.address);

        return json({
          walletId: wallet.id,
          network: wallet.network,
          address: wallet.address,
          privateKey,
          keyFormat: wallet.key_format,
        });
      }

      if (action === "rotate") {
        const walletId = String(body.walletId ?? "");
        const { data: current, error } = await client
          .from("kyven_wallets")
          .select("id,user_id,network")
          .eq("id", walletId)
          .eq("status", "active")
          .single();
        if (error || !current) return json({ error: "Active wallet not found" }, 404);

        await client
          .from("kyven_wallets")
          .update({ status: "rotated", rotated_at: new Date().toISOString() })
          .eq("id", current.id);

        const result = await createWallet(client, actorUserId, {
          userId: current.user_id,
          network: current.network as Network,
        });
        await audit(client, actorUserId, current.id, "wallet_rotated", current.network, null, {
          replacementWalletId: result.wallet?.id ?? null,
        });

        return json(result, 201);
      }

      if (action === "audit") {
        const walletId = String(body.walletId ?? "");
        const { data, error } = await client
          .from("kyven_wallet_audit_logs")
          .select("id,wallet_id,actor_user_id,action,network,address,created_at,metadata")
          .eq("wallet_id", walletId)
          .order("created_at", { ascending: false })
          .limit(100);
        if (error) throw new Error(error.message);
        return json({ logs: data });
      }

      return json({ error: "Unknown action" }, 400);
    } catch (error) {
      if (error instanceof Response) return error;
      console.error(error);
      return json({ error: error instanceof Error ? error.message : "Wallet operation failed" }, 500);
    }
  }),
};
