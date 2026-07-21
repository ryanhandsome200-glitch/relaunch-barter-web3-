import { useState } from "react";
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  Trash2,
  BarChart3,
} from "lucide-react";
import { useAppStore, getNetworkStats } from "./store";
import { DEMO_NETWORKS, FEES, formatTokens, shortenAddress } from "./constants";

export default function Operator() {
  const [selectedNetwork, setSelectedNetwork] = useState(1);
  const members = useAppStore((s) => s.members);
  const transactions = useAppStore((s) => s.transactions);
  const addMember = useAppStore((s) => s.addMember);
  const removeMember = useAppStore((s) => s.removeMember);

  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberAddress, setNewMemberAddress] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const stats = getNetworkStats(selectedNetwork);
  const network = DEMO_NETWORKS.find((n) => n.id === selectedNetwork);
  const networkMembers = members.filter((m) => m.networkId === selectedNetwork);
  const networkTxs = transactions.filter(
    (tx) => tx.networkId === selectedNetwork || tx.sellerNetworkId === selectedNetwork
  );

  const operatorTokenRevenue = networkTxs.reduce(
    (sum, tx) =>
      sum +
      tx.amount *
        (FEES.operatorTokenShare / 100) *
        (tx.crossNetwork && tx.sellerNetworkId === selectedNetwork ? 1 : tx.networkId === selectedNetwork ? (tx.crossNetwork ? 1 : 2) : 0),
    0
  );

  const operatorCashRevenue = networkTxs.reduce(
    (sum, tx) => sum + tx.amount * (FEES.operatorCashShare / 100) * 2,
    0
  );

  const handleAddMember = () => {
    if (!newMemberName || !newMemberAddress) return;
    addMember({
      address: newMemberAddress,
      name: newMemberName,
      networkId: selectedNetwork,
      active: true,
    });
    setNewMemberName("");
    setNewMemberAddress("");
    setShowAddForm(false);
  };

  return (
    <>
      <div className="page-header">
        <h1>Operator Dashboard</h1>
        <p>
          Manage your barter network, view revenue, and monitor member
          transactions
        </p>
      </div>

      <div style={{ marginBottom: 24 }}>
        <label
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--text-secondary)",
            marginBottom: 8,
            display: "block",
          }}
        >
          Select Network
        </label>
        <div className="card-grid card-grid-3">
          {DEMO_NETWORKS.map((net) => (
            <button
              key={net.id}
              className={`network-card${selectedNetwork === net.id ? " selected" : ""}`}
              onClick={() => setSelectedNetwork(net.id)}
              style={{ textAlign: "left", width: "100%" }}
            >
              <div
                className="network-color"
                style={{ background: net.color }}
              >
                {net.name.charAt(0)}
              </div>
              <h3>{net.name}</h3>
              <div className="stats">
                <div className="stat">
                  <strong>{net.members}</strong>
                  members
                </div>
                <div className="stat">
                  <strong>${formatTokens(net.volume, 0)}</strong>
                  volume
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="card-grid card-grid-4" style={{ marginBottom: 32 }}>
        <div className="stat-card accent">
          <div className="label">
            <Users size={14} style={{ display: "inline", marginRight: 4 }} />
            Active Members
          </div>
          <div className="value">{networkMembers.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">
            <DollarSign size={14} style={{ display: "inline", marginRight: 4 }} />
            Total Volume
          </div>
          <div className="value">${formatTokens(stats.totalVolume, 0)}</div>
        </div>
        <div className="stat-card success">
          <div className="label">
            <TrendingUp size={14} style={{ display: "inline", marginRight: 4 }} />
            Token Revenue
          </div>
          <div className="value">{formatTokens(operatorTokenRevenue)} BTX</div>
        </div>
        <div className="stat-card">
          <div className="label">
            <BarChart3 size={14} style={{ display: "inline", marginRight: 4 }} />
            Cash Revenue
          </div>
          <div className="value">${formatTokens(operatorCashRevenue)}</div>
        </div>
      </div>

      <div className="card-grid card-grid-2">
        <div className="card">
          <div className="card-header">
            <h2>
              <Users size={18} style={{ display: "inline", marginRight: 8 }} />
              Members — {network?.name}
            </h2>
            <button
              className="btn btn-sm btn-primary"
              onClick={() => setShowAddForm(!showAddForm)}
            >
              <Plus size={14} />
              Add Member
            </button>
          </div>

          {showAddForm && (
            <div
              style={{
                background: "var(--bg-secondary)",
                padding: 16,
                borderRadius: "var(--radius-sm)",
                marginBottom: 16,
                border: "1px solid var(--border)",
              }}
            >
              <div className="form-group">
                <label>Member Name</label>
                <input
                  className="form-input"
                  placeholder="Business name"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Wallet Address</label>
                <input
                  className="form-input"
                  placeholder="0x..."
                  value={newMemberAddress}
                  onChange={(e) => setNewMemberAddress(e.target.value)}
                />
              </div>
              <button className="btn btn-primary btn-sm" onClick={handleAddMember}>
                Add Member
              </button>
            </div>
          )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Address</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {networkMembers.map((member) => (
                  <tr key={member.address}>
                    <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                      {member.name}
                    </td>
                    <td style={{ fontFamily: "monospace", fontSize: 13 }}>
                      {shortenAddress(member.address)}
                    </td>
                    <td>
                      {new Date(member.joinedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <span
                        className={`badge ${member.active ? "badge-success" : "badge-muted"}`}
                      >
                        {member.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => removeMember(member.address)}
                        title="Remove member"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>
              <Building2
                size={18}
                style={{ display: "inline", marginRight: 8 }}
              />
              Network Transactions
            </h2>
          </div>

          {networkTxs.length === 0 ? (
            <div className="empty-state">
              <h3>No transactions yet</h3>
              <p>Transactions will appear here as members trade</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Amount</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {networkTxs.map((tx) => (
                    <tr key={tx.id}>
                      <td>
                        {new Date(tx.timestamp).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td style={{ fontFamily: "monospace", fontSize: 13 }}>
                        {shortenAddress(tx.from)}
                      </td>
                      <td style={{ fontFamily: "monospace", fontSize: 13 }}>
                        {shortenAddress(tx.to)}
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {formatTokens(tx.amount)} BTX
                      </td>
                      <td>
                        {tx.crossNetwork ? (
                          <span className="badge badge-accent">Cross-Network</span>
                        ) : (
                          <span className="badge badge-muted">Internal</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="fee-breakdown" style={{ marginTop: 20 }}>
            <div className="fee-row">
              <span className="label">Your token revenue (1.5% per side)</span>
              <span className="value">
                {formatTokens(operatorTokenRevenue)} BTX
              </span>
            </div>
            <div className="fee-row">
              <span className="label">Your cash revenue (5% per side)</span>
              <span className="value">${formatTokens(operatorCashRevenue)}</span>
            </div>
            <div className="fee-row">
              <span className="label">Cross-network trades</span>
              <span className="value">{stats.crossNetworkCount}</span>
            </div>
            <div className="fee-row total">
              <span className="label">Total transactions</span>
              <span className="value">{networkTxs.length}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
