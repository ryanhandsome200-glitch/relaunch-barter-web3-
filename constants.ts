export const TOKEN_SYMBOL = "BTX";
export const TOKEN_NAME = "Barter Exchange Token";
export const TOKEN_DECIMALS = 18;

// Fee structure (display only — enforced on-chain via smart contract)
export const FEES = {
  cashFeePercent: 7.5,
  tokenFeePercent: 2.5,
  operatorTokenShare: 1.5,
  platformTokenShare: 1.0,
  platformCashShare: 2.5,
  operatorCashShare: 5.0,
  stakingApy: 4.0,
} as const;

export const DEMO_NETWORKS = [
  {
    id: 1,
    name: "Metro Barter Network",
    slug: "metro",
    operator: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    members: 847,
    volume: 2_450_000,
    color: "#6366f1",
  },
  {
    id: 2,
    name: "Pacific Trade Exchange",
    slug: "pacific",
    operator: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    members: 623,
    volume: 1_890_000,
    color: "#06b6d4",
  },
  {
    id: 3,
    name: "Heartland Barter Co.",
    slug: "heartland",
    operator: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    members: 412,
    volume: 980_000,
    color: "#10b981",
  },
] as const;

export const TRADE_TOKEN_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "transfer",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
  {
    name: "approve",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
  {
    name: "allowance",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "stake",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: [],
  },
  {
    name: "unstake",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: [],
  },
  {
    name: "stakedBalance",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "pendingRewards",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
] as const;

export const BARTER_EXCHANGE_ABI = [
  {
    name: "processPayment",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "seller", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "paymentId", type: "bytes32" },
    ],
    outputs: [],
  },
  {
    name: "memberNetwork",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "member", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "getNetwork",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "networkId", type: "uint256" }],
    outputs: [
      { name: "name", type: "string" },
      { name: "operator", type: "address" },
      { name: "active", type: "bool" },
      { name: "memberCount", type: "uint256" },
      { name: "totalVolume", type: "uint256" },
    ],
  },
] as const;

export function getChainConfig() {
  return {
    chainId: 11155111, // Sepolia testnet
    tradeTokenAddress: (import.meta.env.VITE_TRADE_TOKEN_ADDRESS ||
      "0x0000000000000000000000000000000000000000") as `0x${string}`,
    barterExchangeAddress: (import.meta.env.VITE_BARTER_EXCHANGE_ADDRESS ||
      "0x0000000000000000000000000000000000000000") as `0x${string}`,
    platformWallet: (import.meta.env.VITE_PLATFORM_WALLET ||
      "0x0000000000000000000000000000000000000000") as `0x${string}`,
  };
}

export function formatTokens(value: number | bigint, decimals = 2): string {
  const num = typeof value === "bigint" ? Number(value) / 1e18 : value;
  return num.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function parseTokens(value: string): bigint {
  const num = parseFloat(value);
  if (isNaN(num) || num < 0) return 0n;
  return BigInt(Math.floor(num * 1e18));
}

export function shortenAddress(address: string): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function calculateFees(amount: number) {
  const tokenFee = amount * (FEES.tokenFeePercent / 100);
  const cashFee = amount * (FEES.cashFeePercent / 100);
  const operatorTokens = amount * (FEES.operatorTokenShare / 100);
  const platformTokens = amount * (FEES.platformTokenShare / 100);
  const operatorCash = amount * (FEES.operatorCashShare / 100);
  const platformCash = amount * (FEES.platformCashShare / 100);

  return {
    tokenFee,
    cashFee,
    operatorTokens,
    platformTokens,
    operatorCash,
    platformCash,
    totalTokenCost: amount + tokenFee,
    totalCashCost: cashFee,
  };
}

export function generatePaymentId(): `0x${string}` {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return `0x${Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")}` as `0x${string}`;
}

export function buildPaymentQrData(address: string, networkId?: number): string {
  const data = { type: "barter-pay", address, networkId, v: 1 };
  return JSON.stringify(data);
}

export function parsePaymentQrData(raw: string): {
  address: string;
  networkId?: number;
} | null {
  try {
    const data = JSON.parse(raw);
    if (data.type === "barter-pay" && data.address) {
      return { address: data.address, networkId: data.networkId };
    }
  } catch {
    if (raw.startsWith("0x") && raw.length === 42) {
      return { address: raw };
    }
  }
  return null;
}
