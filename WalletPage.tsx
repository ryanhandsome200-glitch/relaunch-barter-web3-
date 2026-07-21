import { useState } from "react";
import { useWallet } from "./chain-context";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Check, Send, Download } from "lucide-react";
import { useAppStore } from "./store";
import {
  buildPaymentQrData,
  formatTokens,
  shortenAddress,
  calculateFees,
  DEMO_NETWORKS,
} from "./constants";

export default function Wallet() {
  const { address, isConnected } = useWallet();
  const demoBalance = useAppStore((s) => s.demoBalance);
  const demoStaked = useAppStore((s) => s.demoStaked);
  const userNetworkId = useAppStore((s) => s.userNetworkId);
  const processDemoPayment = useAppStore((s) => s.processDemoPayment);

  const [copied, setCopied] = useState(false);
  const [sendTo, setSendTo] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [sendMemo, setSendMemo] = useState("");
  const [sendStatus, setSendStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const displayAddress =
    isConnected && address
      ? address
      : "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";

  const qrData = buildPaymentQrData(displayAddress, userNetworkId);
  const network = DEMO_NETWORKS.find((n) => n.id === userNetworkId);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = () => {
    setSendStatus(null);
    const amount = parseFloat(sendAmount);
    if (!sendTo || !amount) {
      setSendStatus({ type: "error", message: "Enter recipient and amount" });
      return;
    }

    const result = processDemoPayment(displayAddress, sendTo, amount, sendMemo);
    if (result.success) {
      setSendStatus({ type: "success", message: "Payment sent successfully!" });
      setSendTo("");
      setSendAmount("");
      setSendMemo("");
    } else {
      setSendStatus({ type: "error", message: result.error || "Payment failed" });
    }
  };

  const previewFees = sendAmount
    ? calculateFees(parseFloat(sendAmount) || 0)
    : null;

  return (
    <>
      <div className="page-header">
        <h1>Wallet</h1>
        <p>Manage your BTX tokens, receive payments, and send to members</p>
      </div>

      <div className="card-grid card-grid-3" style={{ marginBottom: 32 }}>
        <div className="stat-card accent">
          <div className="label">Available Balance</div>
          <div className="value">{formatTokens(demoBalance)} BTX</div>
        </div>
        <div className="stat-card success">
          <div className="label">Staked</div>
          <div className="value">{formatTokens(demoStaked)} BTX</div>
        </div>
        <div className="stat-card">
          <div className="label">Network</div>
          <div className="value" style={{ fontSize: 18 }}>
            {network?.name ?? `Network #${userNetworkId}`}
          </div>
        </div>
      </div>

      <div className="card-grid card-grid-2">
        <div className="card">
          <div className="card-header">
            <h2>Receive Payment</h2>
          </div>
          <p
            style={{
              fontSize: 14,
              color: "var(--text-secondary)",
              marginBottom: 24,
            }}
          >
            Share this QR code with buyers. Works across all participating
            networks.
          </p>

          <div className="qr-container">
            <QRCodeSVG value={qrData} size={200} level="M" />
          </div>

          <div
            style={{
              marginTop: 24,
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "var(--bg-secondary)",
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
            }}
          >
            <code
              style={{
                flex: 1,
                fontSize: 13,
                color: "var(--text-secondary)",
                wordBreak: "break-all",
              }}
            >
              {displayAddress}
            </code>
            <button
              onClick={handleCopy}
              className="btn btn-sm btn-secondary"
              title="Copy address"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>
              <Send
                size={18}
                style={{ display: "inline", marginRight: 8, verticalAlign: -3 }}
              />
              Send Tokens
            </h2>
          </div>

          {sendStatus && (
            <div className={`alert alert-${sendStatus.type}`}>
              {sendStatus.message}
            </div>
          )}

          <div className="form-group">
            <label>Recipient Address</label>
            <input
              className="form-input"
              placeholder="0x..."
              value={sendTo}
              onChange={(e) => setSendTo(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Amount (BTX)</label>
            <input
              className="form-input"
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={sendAmount}
              onChange={(e) => setSendAmount(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Memo (optional)</label>
            <input
              className="form-input"
              placeholder="What is this payment for?"
              value={sendMemo}
              onChange={(e) => setSendMemo(e.target.value)}
            />
          </div>

          {previewFees && parseFloat(sendAmount) > 0 && (
            <div className="fee-breakdown">
              <div className="fee-row">
                <span className="label">Payment amount</span>
                <span className="value">
                  {formatTokens(parseFloat(sendAmount))} BTX
                </span>
              </div>
              <div className="fee-row">
                <span className="label">Token fee (2.5%)</span>
                <span className="value">
                  {formatTokens(previewFees.tokenFee)} BTX
                </span>
              </div>
              <div className="fee-row">
                <span className="label">Cash fee (7.5%) — off-chain</span>
                <span className="value">${formatTokens(previewFees.cashFee)}</span>
              </div>
              <div className="fee-row total">
                <span className="label">Total token cost</span>
                <span className="value">
                  {formatTokens(previewFees.totalTokenCost)} BTX
                </span>
              </div>
            </div>
          )}

          <button
            className="btn btn-primary btn-full"
            style={{ marginTop: 20 }}
            onClick={handleSend}
          >
            <Send size={16} />
            Send Payment
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h2>
            <Download
              size={18}
              style={{ display: "inline", marginRight: 8, verticalAlign: -3 }}
            />
            Wallet Details
          </h2>
        </div>
        <div className="table-wrap">
          <table>
            <tbody>
              <tr>
                <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                  Address
                </td>
                <td>{shortenAddress(displayAddress)}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                  Token
                </td>
                <td>BTX (Barter Exchange Token)</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                  Network
                </td>
                <td>{network?.name ?? `Network #${userNetworkId}`}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                  Connection
                </td>
                <td>
                  {isConnected ? (
                    <span className="badge badge-success">MetaMask Connected</span>
                  ) : (
                    <span className="badge badge-muted">Demo Mode</span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
