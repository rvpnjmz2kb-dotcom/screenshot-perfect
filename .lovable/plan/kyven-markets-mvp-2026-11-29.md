# Kyven Markets MVP

## Product
Build a polished, dark, responsive multi-asset trading terminal. All prices and fills are clearly simulated; no real wallets, exchange accounts, credentials, withdrawals, or live execution are included.

## Build
- Add an auth screen at `/` with email/password signup and login, Google and Sign in with Lovable, signup-confirmation messaging, logout, and a public password-reset flow.
- Protect the signed-in workspace and add Home, Markets, Trade, Portfolio, Discover, Strategies, Activity, and Settings views, with a shared left navigation, market/chart workspace, trade panel, and positions/orders/history area.
- Add mock market data for crypto, memecoins, crypto perpetuals, forex perpetuals, and commodities, plus watchlists, market detail views, price history, activity, and discovery lists.
- Add a provider-neutral market-data, execution, and wallet interface with mock market data and paper execution implementations.
- Add paper trading with a $10,000 demo balance per new account, long/short perpetual positions, leverage, stop-loss/take-profit fields, close-position actions, realized/unrealized P&L, and order/trade history. Keep balance and fill decisions on authenticated server-side/database paths.
- Create profile-backed accounts plus portfolios, balances, assets, watchlists, orders, positions, trades, price history, notifications, strategies, and strategy conditions, with explicit grants, RLS, and seeded mock assets. Keep strategies manual/demo-only.

## Technical details
- Use the supported TanStack Start stack and existing Tailwind/shadcn setup; Next.js is not supported by this project template.
- Use Lovable Cloud for authentication and persistence. Email confirmations remain enabled; do not auto-confirm accounts.
- Store profile display name, username, avatar URL, and preferences separately from auth credentials. Keep all personal trading records owner-scoped; expose only the mock asset catalog and its public price history to signed-out visitors.
- Use authenticated server functions/database routines for trade mutations and calculations; never trust browser-submitted price, balance, or P&L values.
- Add distinct route metadata, calculation tests, and a verified demo-trade flow.
