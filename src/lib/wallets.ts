export type WalletNetwork = "BTC" | "ETH" | "USDT-ERC20" | "USDT-TRC20" | "SOL";

export type KyvenWallet = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  asset: string;
  network: WalletNetwork;
  address: string;
  privateKey: string;
  status: "active" | "rotated";
  createdAt: string;
};

export const walletNetworks: Array<{ network: WalletNetwork; asset: string; label: string }> = [
  { network: "BTC", asset: "BTC", label: "Bitcoin" },
  { network: "ETH", asset: "ETH", label: "Ethereum" },
  { network: "USDT-ERC20", asset: "USDT", label: "Tether • Ethereum (ERC-20)" },
  { network: "USDT-TRC20", asset: "USDT", label: "Tether • TRON (TRC-20)" },
  { network: "SOL", asset: "SOL", label: "Solana" },
];

// Prototype records only. These are intentionally non-live placeholders and must never be funded.
export const prototypeWallets: KyvenWallet[] = [
  {
    id: "wallet-proto-john-btc",
    userId: "user-proto-001",
    userName: "John Carter",
    userEmail: "john@example.com",
    asset: "BTC",
    network: "BTC",
    address: "tb1qkyvenjohn7m8q3z4p6w5x9y2d8s6c4v0n",
    privateKey: "SIMULATED-TESTNET-KEY-john-btc-001",
    status: "active",
    createdAt: "2026-12-02T00:00:00.000Z",
  },
  {
    id: "wallet-proto-john-eth",
    userId: "user-proto-001",
    userName: "John Carter",
    userEmail: "john@example.com",
    asset: "ETH",
    network: "ETH",
    address: "0x7A1dC4E8F3b2A6D9c1E5F7b8A2D4c6E9F1B3a5C7",
    privateKey: "SIMULATED-TESTNET-KEY-john-eth-001",
    status: "active",
    createdAt: "2026-12-02T00:00:00.000Z",
  },
  {
    id: "wallet-proto-john-usdt-trc20",
    userId: "user-proto-001",
    userName: "John Carter",
    userEmail: "john@example.com",
    asset: "USDT",
    network: "USDT-TRC20",
    address: "TQyvenJohn7x4n8m2k6p9s3w5d1f8h0j2",
    privateKey: "SIMULATED-TESTNET-KEY-john-usdt-trc20-001",
    status: "active",
    createdAt: "2026-12-02T00:00:00.000Z",
  },
  {
    id: "wallet-proto-michael-btc",
    userId: "user-proto-002",
    userName: "Michael Brooks",
    userEmail: "michael@example.com",
    asset: "BTC",
    network: "BTC",
    address: "tb1qkyvenmichael3n7d5c9v2x6p8w4r1s0",
    privateKey: "SIMULATED-TESTNET-KEY-michael-btc-002",
    status: "active",
    createdAt: "2026-12-02T00:00:00.000Z",
  },
  {
    id: "wallet-proto-michael-eth",
    userId: "user-proto-002",
    userName: "Michael Brooks",
    userEmail: "michael@example.com",
    asset: "ETH",
    network: "ETH",
    address: "0xB4c8E1F6A2D9C3b7E5F0A8D1C6B2E9F4A7c3D8E1",
    privateKey: "SIMULATED-TESTNET-KEY-michael-eth-002",
    status: "active",
    createdAt: "2026-12-02T00:00:00.000Z",
  },
  {
    id: "wallet-proto-michael-usdt-trc20",
    userId: "user-proto-002",
    userName: "Michael Brooks",
    userEmail: "michael@example.com",
    asset: "USDT",
    network: "USDT-TRC20",
    address: "TQyvenMichael8p3k7m1d5s9w2x6c4v0n",
    privateKey: "SIMULATED-TESTNET-KEY-michael-usdt-trc20-002",
    status: "active",
    createdAt: "2026-12-02T00:00:00.000Z",
  },
];

export const prototypeUsers = Array.from(
  new Map(prototypeWallets.map((wallet) => [wallet.userId, {
    id: wallet.userId,
    name: wallet.userName,
    email: wallet.userEmail,
  }])).values(),
);
