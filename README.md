# BarterChain — Cross-Network Barter Platform

All project files live in the **root folder** — no subfolders.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Upload all files from this folder to GitHub
2. Import the repo in [vercel.com](https://vercel.com)
3. Vercel auto-detects Vite — click Deploy

## Root files

| File | Purpose |
|------|---------|
| `index.html` | App entry |
| `main.tsx` | React bootstrap |
| `App.tsx` | Router |
| `AppShell.tsx` | Navigation layout |
| `DashboardPage.tsx` | Home dashboard |
| `WalletPage.tsx` | Wallet & QR |
| `PayPage.tsx` | Scan & pay |
| `HistoryPage.tsx` | Transactions |
| `StakePage.tsx` | Staking |
| `OperatorPage.tsx` | Operator dashboard |
| `NetworksPage.tsx` | Networks |
| `constants.ts` | Config & fees |
| `store.ts` | App state |
| `chain-context.tsx` | MetaMask wallet |
| `globals.css` | Styles |
| `TradeToken.sol` | Token contract |
| `BarterExchange.sol` | Exchange contract |
| `package.json` | Dependencies |
| `vite.config.ts` | Build config |
| `vercel.json` | Vercel config |
