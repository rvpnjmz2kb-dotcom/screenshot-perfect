export type WalletNetwork = "BTC" | "ETH" | "USDT-ERC20" | "USDT-TRC20" | "SOL";

export type KyvenWallet = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  asset: string;
  network: WalletNetwork;
  address: string;
  keyFormat: string;
  status: "active" | "rotated" | "revoked";
  createdAt: string;
  rotatedAt?: string | null;
  lastKeyAccessedAt?: string | null;
};

export const walletNetworks: Array<{ network: WalletNetwork; asset: string; label: string }> = [
  { network: "BTC", asset: "BTC", label: "Bitcoin" },
  { network: "ETH", asset: "ETH", label: "Ethereum" },
  { network: "USDT-ERC20", asset: "USDT", label: "Tether • Ethereum (ERC-20)" },
  { network: "USDT-TRC20", asset: "USDT", label: "Tether • TRON (TRC-20)" },
  { network: "SOL", asset: "SOL", label: "Solana" },
];
