import { Link } from "react-router-dom";
import { useWallet } from "./chain-context";
import {
  Wallet,
  QrCode,
  TrendingUp,
  ArrowRight,
  Globe,
  Users,
  DollarSign,
  Coins,
} from "lucide-react";
import { useAppStore, getPlatformStats } from "./store";
import { DEMO_NETWORKS, FEES, formatTokens } from "./constants";

export default function Dashboard() {
  const { isConnected } = useWallet();
  const demoBalance = useAppStore((s) => s.demoBalance);
  const demoStaked = useAppStore((s) => s.demoStaked);
  const transactions = useAppStore((s) => s.transactions);
  const userName = useAppStore((s) => s.userName);
  const stats = getPlatformStats();

  const recentTxs = transactions.slice(0, 5);

  return (
    <>
      <div className="hero">
        <h1>Welcome back, {userName}</h1>
        <p>
          Trade across {DEMO_NETWORKS.length} barter networks with BTX tokens.
          Scan, pay, and earn {FEES.stakingApy}% staking rewards.
        </p>
        <div className="hero-actions">
          <Link to="/pay" className="btn btn-primary btn-lg">
            <QrCode size={18} />
            Scan & Pay
          </Link>
          <Link to="/wallet" className="btn btn-secondary btn-lg">
            <Wallet size={18} />
            View Wallet
          </Link>
        </div>
      </div>

      {!isConnected && (
        <div className="alert alert-info">
          <Globe size={18} />
          <div>
            Running in <strong>Demo Mode</strong> with simulated balances and
            transactions. Connect MetaMask to interact with the blockchain on
            Sepolia testnet.
          </div>
        </div>
      )}

      <div className="card-grid card-grid-4" style={{ marginBottom: 32 }}>
        <div className="stat-card accent">
          <div className="label">Token Balance</div>
          <div className="value">{formatTokens(demoBalance)} BTX</div>
          <div className="sub">Available to trade</div>
        </div>
        <div className="stat-card success">
          <div className="label">Staked</div>
          <div className="value">{formatTokens(demoStaked)} BTX</div>
          <div className="sub">Earning {FEES.stakingApy}% APY</div>
        </div>
        <div className="stat-card">
          <div className="label">Transactions</div>
          <div className="value">{transactions.length}</div>
          <div className="sub">All time</div>
        </div>
        <div className="stat-card">
          <div className="label">Networks</div>
          <div className="value">{DEMO_NETWORKS.length}</div>
          <div className="sub">Cross-network enabled</div>
        </div>
      </div>

      <div className="card-grid card-grid-2" style={{ marginBottom: 32 }}>
        <div className="card">
          <div className="card-header">
            <h2>Platform Overview</h2>
          </div>
          <div className="card-grid card-grid-2">
            <div className="stat-card">
              <div className="label">
                <Users size={14} style={{ display: "inline", marginRight: 4 }} />
                Total Members
              </div>
              <div className="value">{stats.memberCount}</div>
            </div>
            <div className="stat-card">
              <div className="label">
                <DollarSign
                  size={14}
                  style={{ display: "inline", marginRight: 4 }}
                />
                Total Volume
              </div>
              <div className="value">
                ${formatTokens(stats.totalVolume, 0)}
              </div>
            </div>
            <div className="stat-card">
              <div className="label">
                <Coins size={14} style={{ display: "inline", marginRight: 4 }} />
                Token Revenue
              </div>
              <div className="value">
                {formatTokens(stats.platformTokenRevenue)} BTX
              </div>
            </div>
            <div className="stat-card">
              <div className="label">Cross-Network Trades</div>
              <div className="value">{stats.crossNetworkCount}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Fee Structure</h2>
          </div>
          <div className="fee-breakdown">
            <div className="fee-row">
              <span className="label">Cash fee (each side)</span>
              <span className="value">{FEES.cashFeePercent}%</span>
            </div>
            <div className="fee-row">
              <span className="label">Token fee (each side)</span>
              <span className="value">{FEES.tokenFeePercent}%</span>
            </div>
            <div className="fee-row">
              <span className="label">Operator token share</span>
              <span className="value">{FEES.operatorTokenShare}%</span>
            </div>
            <div className="fee-row">
              <span className="label">Platform token share</span>
              <span className="value">{FEES.platformTokenShare}%</span>
            </div>
            <div className="fee-row">
              <span className="label">Staking APY</span>
              <span className="value">{FEES.stakingApy}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Recent Transactions</h2>
          <Link to="/history" className="btn btn-sm btn-secondary">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        {recentTxs.length === 0 ? (
          <div className="empty-state">
            <h3>No transactions yet</h3>
            <p>Scan a QR code to make your first payment</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Token Fee</th>
                  <th>Network</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTxs.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      {new Date(tx.timestamp).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                      {formatTokens(tx.amount)} BTX
                    </td>
                    <td>{formatTokens(tx.tokenFee)} BTX</td>
                    <td>
                      {tx.crossNetwork ? (
                        <span className="badge badge-accent">Cross-Network</span>
                      ) : (
                        <span className="badge badge-muted">
                          Network #{tx.networkId}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-success">{tx.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card-grid card-grid-3" style={{ marginTop: 32 }}>
        <Link to="/pay" className="card" style={{ cursor: "pointer" }}>
          <QrCode
            size={24}
            style={{ color: "var(--accent-light)", marginBottom: 12 }}
          />
          <h3 style={{ fontSize: 16, marginBottom: 6 }}>Scan & Pay</h3>
          <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            Scan a member&apos;s QR code to pay with BTX tokens
          </p>
        </Link>
        <Link to="/stake" className="card" style={{ cursor: "pointer" }}>
          <TrendingUp
            size={24}
            style={{ color: "var(--success)", marginBottom: 12 }}
          />
          <h3 style={{ fontSize: 16, marginBottom: 6 }}>Stake Tokens</h3>
          <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            Earn {FEES.stakingApy}% APY on staked BTX tokens
          </p>
        </Link>
        <Link to="/networks" className="card" style={{ cursor: "pointer" }}>
          <Globe
            size={24}
            style={{ color: "var(--warning)", marginBottom: 12 }}
          />
          <h3 style={{ fontSize: 16, marginBottom: 6 }}>Browse Networks</h3>
          <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            Trade with members across all participating networks
          </p>
        </Link>
      </div>
    </>
  );
}
