import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_NETWORKS, FEES, generatePaymentId } from "./constants";

export type TransactionStatus = "completed" | "pending" | "failed";

export interface Transaction {
  id: string;
  paymentId: string;
  from: string;
  to: string;
  amount: number;
  tokenFee: number;
  cashFee: number;
  networkId: number;
  sellerNetworkId: number;
  crossNetwork: boolean;
  status: TransactionStatus;
  timestamp: number;
  memo?: string;
}

export interface Member {
  address: string;
  name: string;
  networkId: number;
  joinedAt: number;
  active: boolean;
}

export interface StakeInfo {
  stakedAmount: number;
  pendingRewards: number;
  stakeDate: number;
}

interface AppState {
  // User profile
  userName: string;
  userNetworkId: number;
  setUserName: (name: string) => void;
  setUserNetworkId: (id: number) => void;

  // Demo wallet balance (used when no on-chain connection)
  demoBalance: number;
  demoStaked: number;
  setDemoBalance: (balance: number) => void;

  // Transactions
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, "id" | "timestamp">) => void;

  // Members (operator view)
  members: Member[];
  addMember: (member: Omit<Member, "joinedAt">) => void;
  removeMember: (address: string) => void;

  // Staking
  stakeInfo: StakeInfo;
  stake: (amount: number) => void;
  unstake: (amount: number) => void;
  claimRewards: () => void;

  // Payment processing
  processDemoPayment: (
    from: string,
    to: string,
    amount: number,
    memo?: string
  ) => { success: boolean; error?: string; transaction?: Transaction };
}

const INITIAL_MEMBERS: Member[] = [
  {
    address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    name: "Alice Johnson",
    networkId: 1,
    joinedAt: Date.now() - 86400000 * 90,
    active: true,
  },
  {
    address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    name: "Bob's Auto Repair",
    networkId: 1,
    joinedAt: Date.now() - 86400000 * 60,
    active: true,
  },
  {
    address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    name: "Carol's Catering",
    networkId: 2,
    joinedAt: Date.now() - 86400000 * 45,
    active: true,
  },
  {
    address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    name: "Dave's Design Studio",
    networkId: 3,
    joinedAt: Date.now() - 86400000 * 30,
    active: true,
  },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-001",
    paymentId: generatePaymentId(),
    from: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    amount: 500,
    tokenFee: 12.5,
    cashFee: 37.5,
    networkId: 1,
    sellerNetworkId: 1,
    crossNetwork: false,
    status: "completed",
    timestamp: Date.now() - 86400000 * 2,
    memo: "Auto repair services",
  },
  {
    id: "tx-002",
    paymentId: generatePaymentId(),
    from: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    to: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    amount: 1200,
    tokenFee: 30,
    cashFee: 90,
    networkId: 1,
    sellerNetworkId: 2,
    crossNetwork: true,
    status: "completed",
    timestamp: Date.now() - 86400000 * 5,
    memo: "Corporate event catering",
  },
];

function calculateRewards(staked: number, stakeDate: number): number {
  if (staked <= 0 || stakeDate <= 0) return 0;
  const elapsedMs = Date.now() - stakeDate;
  const elapsedYears = elapsedMs / (365 * 24 * 60 * 60 * 1000);
  return staked * (FEES.stakingApy / 100) * elapsedYears;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      userName: "Demo Member",
      userNetworkId: 1,
      setUserName: (name) => set({ userName: name }),
      setUserNetworkId: (id) => set({ userNetworkId: id }),

      demoBalance: 10000,
      demoStaked: 2500,
      setDemoBalance: (balance) => set({ demoBalance: balance }),

      transactions: INITIAL_TRANSACTIONS,
      addTransaction: (tx) =>
        set((state) => ({
          transactions: [
            {
              ...tx,
              id: `tx-${Date.now()}`,
              timestamp: Date.now(),
            },
            ...state.transactions,
          ],
        })),

      members: INITIAL_MEMBERS,
      addMember: (member) =>
        set((state) => ({
          members: [
            ...state.members,
            { ...member, joinedAt: Date.now() },
          ],
        })),
      removeMember: (address) =>
        set((state) => ({
          members: state.members.filter((m) => m.address !== address),
        })),

      stakeInfo: {
        stakedAmount: 2500,
        pendingRewards: 8.22,
        stakeDate: Date.now() - 86400000 * 30,
      },

      stake: (amount) => {
        const { demoBalance, stakeInfo } = get();
        if (amount <= 0 || amount > demoBalance) return;

        const rewards = calculateRewards(
          stakeInfo.stakedAmount,
          stakeInfo.stakeDate
        );

        set({
          demoBalance: demoBalance - amount,
          demoStaked: get().demoStaked + amount,
          stakeInfo: {
            stakedAmount: stakeInfo.stakedAmount + amount + rewards,
            pendingRewards: 0,
            stakeDate: Date.now(),
          },
        });
      },

      unstake: (amount) => {
        const { stakeInfo, demoBalance } = get();
        if (amount <= 0 || amount > stakeInfo.stakedAmount) return;

        const rewards = calculateRewards(
          stakeInfo.stakedAmount,
          stakeInfo.stakeDate
        );

        set({
          demoBalance: demoBalance + amount + rewards,
          demoStaked: get().demoStaked - amount,
          stakeInfo: {
            stakedAmount: stakeInfo.stakedAmount - amount,
            pendingRewards: 0,
            stakeDate:
              stakeInfo.stakedAmount - amount > 0
                ? stakeInfo.stakeDate
                : 0,
          },
        });
      },

      claimRewards: () => {
        const { stakeInfo, demoBalance } = get();
        const rewards = calculateRewards(
          stakeInfo.stakedAmount,
          stakeInfo.stakeDate
        );
        if (rewards <= 0) return;

        set({
          demoBalance: demoBalance + rewards,
          stakeInfo: {
            ...stakeInfo,
            pendingRewards: 0,
            stakeDate: Date.now(),
          },
        });
      },

      processDemoPayment: (from, to, amount, memo) => {
        const { demoBalance, userNetworkId, addTransaction } = get();
        const tokenFee = amount * (FEES.tokenFeePercent / 100);
        const cashFee = amount * (FEES.cashFeePercent / 100);
        const totalCost = amount + tokenFee;

        if (amount <= 0) {
          return { success: false, error: "Amount must be greater than 0" };
        }
        if (totalCost > demoBalance) {
          return { success: false, error: "Insufficient token balance" };
        }

        const sellerMember = get().members.find(
          (m) => m.address.toLowerCase() === to.toLowerCase()
        );
        const sellerNetworkId = sellerMember?.networkId ?? userNetworkId;

        const tx: Omit<Transaction, "id" | "timestamp"> = {
          paymentId: generatePaymentId(),
          from,
          to,
          amount,
          tokenFee,
          cashFee,
          networkId: userNetworkId,
          sellerNetworkId,
          crossNetwork: sellerNetworkId !== userNetworkId,
          status: "completed",
          memo,
        };

        set({ demoBalance: demoBalance - totalCost });
        addTransaction(tx);

        return {
          success: true,
          transaction: { ...tx, id: `tx-${Date.now()}`, timestamp: Date.now() },
        };
      },
    }),
    { name: "barter-exchange-store" }
  )
);

export function getNetworkStats(networkId: number) {
  const network = DEMO_NETWORKS.find((n) => n.id === networkId);
  const store = useAppStore.getState();
  const networkTxs = store.transactions.filter(
    (tx) => tx.networkId === networkId || tx.sellerNetworkId === networkId
  );
  const networkMembers = store.members.filter((m) => m.networkId === networkId);

  const totalVolume = networkTxs.reduce((sum, tx) => sum + tx.amount, 0);
  const tokenRevenue = networkTxs.reduce(
    (sum, tx) =>
      sum +
      tx.amount * (FEES.operatorTokenShare / 100) *
        (tx.crossNetwork ? 1 : 2),
    0
  );

  return {
    network,
    memberCount: networkMembers.length,
    totalVolume: totalVolume || network?.volume || 0,
    tokenRevenue,
    transactionCount: networkTxs.length,
    crossNetworkCount: networkTxs.filter((tx) => tx.crossNetwork).length,
  };
}

export function getPlatformStats() {
  const store = useAppStore.getState();
  const txs = store.transactions;

  const totalVolume = txs.reduce((sum, tx) => sum + tx.amount, 0);
  const platformTokenRevenue = txs.reduce(
    (sum, tx) => sum + tx.amount * (FEES.platformTokenShare / 100) * 2,
    0
  );
  const platformCashRevenue = txs.reduce(
    (sum, tx) => sum + tx.amount * (FEES.platformCashShare / 100) * 2,
    0
  );

  return {
    totalVolume,
    platformTokenRevenue,
    platformCashRevenue,
    transactionCount: txs.length,
    networkCount: DEMO_NETWORKS.length,
    memberCount: store.members.length,
    crossNetworkCount: txs.filter((tx) => tx.crossNetwork).length,
  };
}
