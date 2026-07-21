import { useState } from "react";
import { useWallet } from "./chain-context";
import { ArrowUpRight, ArrowDownLeft, Filter } from "lucide-react";
import { useAppStore } from "./store";
import { formatTokens, shortenAddress, DEMO_NETWORKS } from "./constants";

type FilterType = "all" | "sent" | "received" | "cross-network";

export default function History() {
  const { address, isConnected } = useWallet();
  const transactions = useAppStore((s) => s.transactions);
  const [filter, setFilter] = useState<FilterType>("all");

  const displayAddress =
    isConnected && address
      ? address.toLowerCase()
      : "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266".toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (filter === "sent") return tx.from.toLowerCase() === displayAddress;
    if (filter === "received") return tx.to.toLowerCase() === displayAddress;
    if (filter === "cross-network") return tx.crossNetwork;
    return true;
  });

  const totalSent = transactions
    .filter((tx) => tx.from.toLowerCase() === displayAddress)
    .reduce((sum, tx) => sum + tx.amount + tx.tokenFee, 0);

  const totalReceived = transactions
    .filter((tx) => tx.to.toLowerCase() === displayAddress)
    .reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <>
      <div className="page-header">
        <h1>Transaction History</h1>
        <p>View all your BTX token payments and fee records</p>
      </div>

      <div className="card-grid card-grid-3" style={{ marginBottom: 32 }}>
        <div className="stat-card">
          <div className="label">Total Transactions</div>
          <div className="value">{transactions.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Total Sent</div>
          <div className="value" style={{ color: "var(--danger)" }}>
            {formatTokens(totalSent)} BTX
          </div>
        </div>
        <div className="stat-card success">
          <div className="label">Total Received</div>
          <div className="value">{formatTokens(totalReceived)} BTX</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>
            <Filter size={18} style={{ display: "inline", marginRight: 8 }} />
            Transactions
          </h2>
          <div className="tabs" style={{ marginBottom: 0 }}>
            {(
              [
                ["all", "All"],
                ["sent", "Sent"],
                ["received", "Received"],
                ["cross-network", "Cross-Network"],
              ] as [FilterType, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                className={`tab${filter === key ? " active" : ""}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <h3>No transactions found</h3>
            <p>Try changing the filter or make your first payment</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Counterparty</th>
                  <th>Amount</th>
                  <th>Token Fee</th>
                  <th>Cash Fee</th>
                  <th>Network</th>
                  <th>Memo</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx) => {
                  const isSent = tx.from.toLowerCase() === displayAddress;
                  const counterparty = isSent ? tx.to : tx.from;
                  const buyerNetwork = DEMO_NETWORKS.find(
                    (n) => n.id === tx.networkId
                  );
                  const sellerNetwork = DEMO_NETWORKS.find(
                    (n) => n.id === tx.sellerNetworkId
                  );

                  return (
                    <tr key={tx.id}>
                      <td>
                        {isSent ? (
                          <span
                            style={{
                              color: "var(--danger)",
                              display: "flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <ArrowUpRight size={14} /> Sent
                          </span>
                        ) : (
                          <span
                            style={{
                              color: "var(--success)",
                              display: "flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <ArrowDownLeft size={14} /> Received
                          </span>
                        )}
                      </td>
                      <td>
                        {new Date(tx.timestamp).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td style={{ fontFamily: "monospace", fontSize: 13 }}>
                        {shortenAddress(counterparty)}
                      </td>
                      <td
                        style={{
                          fontWeight: 600,
                          color: isSent ? "var(--danger)" : "var(--success)",
                        }}
                      >
                        {isSent ? "-" : "+"}
                        {formatTokens(tx.amount)} BTX
                      </td>
                      <td>{formatTokens(tx.tokenFee)} BTX</td>
                      <td>${formatTokens(tx.cashFee)}</td>
                      <td>
                        {tx.crossNetwork ? (
                          <span className="badge badge-accent">
                            {buyerNetwork?.name?.split(" ")[0]} ↔{" "}
                            {sellerNetwork?.name?.split(" ")[0]}
                          </span>
                        ) : (
                          <span className="badge badge-muted">
                            {buyerNetwork?.name ?? `Network #${tx.networkId}`}
                          </span>
                        )}
                      </td>
                      <td
                        style={{
                          maxWidth: 150,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {tx.memo ?? "—"}
                      </td>
                      <td>
                        <span className="badge badge-success">{tx.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
