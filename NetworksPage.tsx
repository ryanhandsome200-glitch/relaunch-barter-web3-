import { useState } from "react";
import { Globe, Users, DollarSign, CheckCircle, ArrowRightLeft } from "lucide-react";
import { useAppStore } from "./store";
import { DEMO_NETWORKS, formatTokens, FEES } from "./constants";

export default function Networks() {
  const userNetworkId = useAppStore((s) => s.userNetworkId);
  const setUserNetworkId = useAppStore((s) => s.setUserNetworkId);
  const transactions = useAppStore((s) => s.transactions);
  const [selectedId, setSelectedId] = useState(userNetworkId);

  const crossNetworkTxs = transactions.filter((tx) => tx.crossNetwork);

  const handleJoin = (networkId: number) => {
    setSelectedId(networkId);
    setUserNetworkId(networkId);
  };

  return (
    <>
      <div className="page-header">
        <h1>Barter Networks</h1>
        <p>
          Browse participating barter networks. Trade with members across all
          networks using universal BTX tokens.
        </p>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 32 }}>
        <Globe size={18} />
        <div>
          <strong>Cross-Network Trading Enabled</strong> — Your QR code and BTX
          tokens work with members on any participating network. Fees are
          automatically split between network operators.
        </div>
      </div>

      <div className="card-grid card-grid-3" style={{ marginBottom: 32 }}>
        {DEMO_NETWORKS.map((network) => {
          const isCurrentNetwork = userNetworkId === network.id;
          const networkTxCount = transactions.filter(
            (tx) =>
              tx.networkId === network.id ||
              tx.sellerNetworkId === network.id
          ).length;

          return (
            <div
              key={network.id}
              className={`network-card${selectedId === network.id ? " selected" : ""}`}
              onClick={() => setSelectedId(network.id)}
            >
              <div
                className="network-color"
                style={{ background: network.color }}
              >
                {network.name.charAt(0)}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 4,
                }}
              >
                <h3>{network.name}</h3>
                {isCurrentNetwork && (
                  <span className="badge badge-success">Your Network</span>
                )}
              </div>

              <p
                style={{
                  fontSize: 13,
                  color: "var(--text-muted)",
                  marginBottom: 16,
                }}
              >
                Operator: {network.operator.slice(0, 10)}...
              </p>

              <div className="stats">
                <div className="stat">
                  <strong>{network.members.toLocaleString()}</strong>
                  members
                </div>
                <div className="stat">
                  <strong>${formatTokens(network.volume, 0)}</strong>
                  volume
                </div>
                <div className="stat">
                  <strong>{networkTxCount}</strong>
                  trades
                </div>
              </div>

              {!isCurrentNetwork && (
                <button
                  className="btn btn-primary btn-full btn-sm"
                  style={{ marginTop: 16 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleJoin(network.id);
                  }}
                >
                  Switch to This Network
                </button>
              )}

              {isCurrentNetwork && (
                <div
                  style={{
                    marginTop: 16,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    color: "var(--success)",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle size={16} />
                  Active Network
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="card-grid card-grid-2">
        <div className="card">
          <div className="card-header">
            <h2>
              <ArrowRightLeft
                size={18}
                style={{ display: "inline", marginRight: 8 }}
              />
              Cross-Network Trades
            </h2>
          </div>

          {crossNetworkTxs.length === 0 ? (
            <div className="empty-state">
              <Globe />
              <h3>No cross-network trades yet</h3>
              <p>
                Pay a member on a different network to see cross-network trades
                here
              </p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Buyer Network</th>
                    <th>Seller Network</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {crossNetworkTxs.map((tx) => {
                    const buyerNet = DEMO_NETWORKS.find(
                      (n) => n.id === tx.networkId
                    );
                    const sellerNet = DEMO_NETWORKS.find(
                      (n) => n.id === tx.sellerNetworkId
                    );
                    return (
                      <tr key={tx.id}>
                        <td>
                          {new Date(tx.timestamp).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td>
                          <span
                            className="badge badge-accent"
                            style={{
                              background: `${buyerNet?.color}22`,
                              color: buyerNet?.color,
                            }}
                          >
                            {buyerNet?.name ?? `Network #${tx.networkId}`}
                          </span>
                        </td>
                        <td>
                          <span
                            className="badge badge-accent"
                            style={{
                              background: `${sellerNet?.color}22`,
                              color: sellerNet?.color,
                            }}
                          >
                            {sellerNet?.name ??
                              `Network #${tx.sellerNetworkId}`}
                          </span>
                        </td>
                        <td style={{ fontWeight: 600 }}>
                          {formatTokens(tx.amount)} BTX
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Network Ecosystem</h2>
          </div>

          <div className="card-grid card-grid-2" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="label">
                <Globe size={14} style={{ display: "inline", marginRight: 4 }} />
                Total Networks
              </div>
              <div className="value">{DEMO_NETWORKS.length}</div>
            </div>
            <div className="stat-card">
              <div className="label">
                <Users size={14} style={{ display: "inline", marginRight: 4 }} />
                Total Members
              </div>
              <div className="value">
                {DEMO_NETWORKS.reduce((s, n) => s + n.members, 0).toLocaleString()}
              </div>
            </div>
            <div className="stat-card">
              <div className="label">
                <DollarSign
                  size={14}
                  style={{ display: "inline", marginRight: 4 }}
                />
                Combined Volume
              </div>
              <div className="value">
                $
                {formatTokens(
                  DEMO_NETWORKS.reduce((s, n) => s + n.volume, 0),
                  0
                )}
              </div>
            </div>
            <div className="stat-card">
              <div className="label">Cross-Network Trades</div>
              <div className="value">{crossNetworkTxs.length}</div>
            </div>
          </div>

          <div className="fee-breakdown">
            <div className="fee-row">
              <span className="label">Cross-network token fee</span>
              <span className="value">{FEES.tokenFeePercent}% per side</span>
            </div>
            <div className="fee-row">
              <span className="label">Operator share (each network)</span>
              <span className="value">{FEES.operatorTokenShare}%</span>
            </div>
            <div className="fee-row">
              <span className="label">Platform share</span>
              <span className="value">{FEES.platformTokenShare}% per side</span>
            </div>
            <div className="fee-row total">
              <span className="label">Staking APY for members</span>
              <span className="value">{FEES.stakingApy}%</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
