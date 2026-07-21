import { useState, useRef } from "react";
import { useWallet } from "./chain-context";
import { QrCode, Camera, ArrowRight, AlertCircle } from "lucide-react";
import { useAppStore } from "./store";
import {
  parsePaymentQrData,
  calculateFees,
  formatTokens,
  shortenAddress,
  DEMO_NETWORKS,
} from "./constants";

export default function Pay() {
  const { address, isConnected } = useWallet();
  const demoBalance = useAppStore((s) => s.demoBalance);
  const members = useAppStore((s) => s.members);
  const processDemoPayment = useAppStore((s) => s.processDemoPayment);

  const [mode, setMode] = useState<"scan" | "manual">("manual");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [qrInput, setQrInput] = useState("");
  const [status, setStatus] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayAddress =
    isConnected && address
      ? address
      : "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";

  const recipientMember = members.find(
    (m) => m.address.toLowerCase() === recipientAddress.toLowerCase()
  );
  const recipientNetwork = recipientMember
    ? DEMO_NETWORKS.find((n) => n.id === recipientMember.networkId)
    : null;

  const fees = amount ? calculateFees(parseFloat(amount) || 0) : null;

  const handleQrPaste = () => {
    const parsed = parsePaymentQrData(qrInput.trim());
    if (parsed) {
      setRecipientAddress(parsed.address);
      setStatus({
        type: "info",
        message: `Recipient loaded${parsed.networkId ? ` from Network #${parsed.networkId}` : ""}`,
      });
      setMode("manual");
    } else {
      setStatus({ type: "error", message: "Invalid QR code data" });
    }
  };

  const handlePay = () => {
    setStatus(null);
    const numAmount = parseFloat(amount);

    if (!recipientAddress) {
      setStatus({ type: "error", message: "Enter a recipient address" });
      return;
    }
    if (!numAmount || numAmount <= 0) {
      setStatus({ type: "error", message: "Enter a valid amount" });
      return;
    }

    const result = processDemoPayment(
      displayAddress,
      recipientAddress,
      numAmount,
      memo
    );

    if (result.success) {
      setStatus({
        type: "success",
        message: `Payment of ${formatTokens(numAmount)} BTX sent to ${shortenAddress(recipientAddress)}!`,
      });
      setAmount("");
      setMemo("");
    } else {
      setStatus({ type: "error", message: result.error || "Payment failed" });
    }
  };

  const quickMembers = members.filter((m) => m.address !== displayAddress);

  return (
    <>
      <div className="page-header">
        <h1>Pay / Scan</h1>
        <p>Scan a member&apos;s QR code or enter their address to pay with BTX</p>
      </div>

      <div className="tabs">
        <button
          className={`tab${mode === "manual" ? " active" : ""}`}
          onClick={() => setMode("manual")}
        >
          Manual Entry
        </button>
        <button
          className={`tab${mode === "scan" ? " active" : ""}`}
          onClick={() => setMode("scan")}
        >
          Scan QR
        </button>
      </div>

      {status && (
        <div className={`alert alert-${status.type}`}>
          {status.type === "error" && <AlertCircle size={18} />}
          {status.message}
        </div>
      )}

      <div className="card-grid card-grid-2">
        <div className="card">
          {mode === "scan" ? (
            <>
              <div className="card-header">
                <h2>
                  <Camera size={18} style={{ display: "inline", marginRight: 8 }} />
                  Scan QR Code
                </h2>
              </div>
              <p
                style={{
                  fontSize: 14,
                  color: "var(--text-secondary)",
                  marginBottom: 20,
                }}
              >
                Paste QR code data below, or upload a QR code image. Camera
                scanning requires HTTPS in production.
              </p>

              <div className="form-group">
                <label>QR Code Data</label>
                <textarea
                  className="form-input"
                  rows={4}
                  placeholder='Paste QR data here, e.g. {"type":"barter-pay","address":"0x..."}'
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  style={{ resize: "vertical" }}
                />
              </div>

              <button
                className="btn btn-primary btn-full"
                onClick={handleQrPaste}
              >
                <QrCode size={16} />
                Load Recipient
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
              />
            </>
          ) : (
            <>
              <div className="card-header">
                <h2>Payment Details</h2>
              </div>

              <div className="form-group">
                <label>Recipient Address</label>
                <input
                  className="form-input"
                  placeholder="0x..."
                  value={recipientAddress}
                  onChange={(e) => setRecipientAddress(e.target.value)}
                />
                {recipientMember && (
                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 13,
                      color: "var(--text-secondary)",
                    }}
                  >
                    {recipientMember.name}
                    {recipientNetwork && (
                      <span className="badge badge-accent" style={{ marginLeft: 8 }}>
                        {recipientNetwork.name}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Amount (BTX)</label>
                <input
                  className="form-input"
                  type="number"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 12,
                    color: "var(--text-muted)",
                  }}
                >
                  Balance: {formatTokens(demoBalance)} BTX
                </div>
              </div>

              <div className="form-group">
                <label>Memo</label>
                <input
                  className="form-input"
                  placeholder="Description of goods/services"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                />
              </div>

              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={handlePay}
                disabled={!recipientAddress || !amount}
              >
                Pay {amount ? `${formatTokens(parseFloat(amount))} BTX` : ""}
                <ArrowRight size={18} />
              </button>
            </>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Fee Breakdown</h2>
          </div>

          {fees && parseFloat(amount) > 0 ? (
            <>
              <div className="fee-breakdown">
                <div className="fee-row">
                  <span className="label">Transaction amount</span>
                  <span className="value">
                    {formatTokens(parseFloat(amount))} BTX
                  </span>
                </div>
                <div className="fee-row">
                  <span className="label">Your token fee (2.5%)</span>
                  <span className="value">
                    {formatTokens(fees.tokenFee)} BTX
                  </span>
                </div>
                <div className="fee-row">
                  <span className="label">Your cash fee (7.5%)</span>
                  <span className="value">${formatTokens(fees.cashFee)}</span>
                </div>
                <div className="fee-row">
                  <span className="label">Operator share (1.5%)</span>
                  <span className="value">
                    {formatTokens(fees.operatorTokens)} BTX
                  </span>
                </div>
                <div className="fee-row">
                  <span className="label">Platform share (1.0%)</span>
                  <span className="value">
                    {formatTokens(fees.platformTokens)} BTX
                  </span>
                </div>
                <div className="fee-row total">
                  <span className="label">Total token deducted</span>
                  <span className="value">
                    {formatTokens(fees.totalTokenCost)} BTX
                  </span>
                </div>
              </div>

              {recipientNetwork && (
                <div className="alert alert-info" style={{ marginTop: 16 }}>
                  {recipientMember &&
                  recipientMember.networkId !==
                    useAppStore.getState().userNetworkId
                    ? "Cross-network trade — fees split between both network operators"
                    : "Same-network trade — fees go to your network operator"}
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <QrCode />
              <h3>Enter amount to see fees</h3>
              <p>Fee breakdown appears when you enter a payment amount</p>
            </div>
          )}

          <div style={{ marginTop: 24 }}>
            <h3
              style={{
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 12,
                color: "var(--text-secondary)",
              }}
            >
              Quick Pay — Members
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {quickMembers.slice(0, 4).map((member) => {
                const net = DEMO_NETWORKS.find((n) => n.id === member.networkId);
                return (
                  <button
                    key={member.address}
                    className="btn btn-secondary btn-full"
                    style={{ justifyContent: "flex-start" }}
                    onClick={() => {
                      setRecipientAddress(member.address);
                      setMode("manual");
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: net?.color ?? "var(--accent)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "white",
                        flexShrink: 0,
                      }}
                    >
                      {member.name.charAt(0)}
                    </div>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontWeight: 600 }}>{member.name}</div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-muted)",
                        }}
                      >
                        {shortenAddress(member.address)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
