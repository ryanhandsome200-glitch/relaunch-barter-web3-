import { useState } from "react";
import { TrendingUp, Lock, Unlock, Gift } from "lucide-react";
import { useAppStore } from "./store";
import { FEES, formatTokens } from "./constants";

export default function Stake() {
  const demoBalance = useAppStore((s) => s.demoBalance);
  const demoStaked = useAppStore((s) => s.demoStaked);
  const stakeInfo = useAppStore((s) => s.stakeInfo);
  const stake = useAppStore((s) => s.stake);
  const unstake = useAppStore((s) => s.unstake);
  const claimRewards = useAppStore((s) => s.claimRewards);

  const [stakeAmount, setStakeAmount] = useState("");
  const [unstakeAmount, setUnstakeAmount] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const pendingRewards = (() => {
    if (stakeInfo.stakedAmount <= 0 || stakeInfo.stakeDate <= 0) return 0;
    const elapsedMs = Date.now() - stakeInfo.stakeDate;
    const elapsedYears = elapsedMs / (365 * 24 * 60 * 60 * 1000);
    return stakeInfo.stakedAmount * (FEES.stakingApy / 100) * elapsedYears;
  })();

  const projectedYearly = stakeInfo.stakedAmount * (FEES.stakingApy / 100);

  const handleStake = () => {
    const amount = parseFloat(stakeAmount);
    if (!amount || amount <= 0) {
      setMessage({ type: "error", text: "Enter a valid amount" });
      return;
    }
    if (amount > demoBalance) {
      setMessage({ type: "error", text: "Insufficient balance" });
      return;
    }
    stake(amount);
    setMessage({
      type: "success",
      text: `Staked ${formatTokens(amount)} BTX successfully!`,
    });
    setStakeAmount("");
  };

  const handleUnstake = () => {
    const amount = parseFloat(unstakeAmount);
    if (!amount || amount <= 0) {
      setMessage({ type: "error", text: "Enter a valid amount" });
      return;
    }
    if (amount > stakeInfo.stakedAmount) {
      setMessage({ type: "error", text: "Insufficient staked balance" });
      return;
    }
    unstake(amount);
    setMessage({
      type: "success",
      text: `Unstaked ${formatTokens(amount)} BTX (+ rewards)!`,
    });
    setUnstakeAmount("");
  };

  const handleClaim = () => {
    if (pendingRewards <= 0) {
      setMessage({ type: "error", text: "No rewards to claim yet" });
      return;
    }
    claimRewards();
    setMessage({
      type: "success",
      text: `Claimed ${formatTokens(pendingRewards)} BTX in rewards!`,
    });
  };

  return (
    <>
      <div className="page-header">
        <h1>Stake BTX</h1>
        <p>
          Earn {FEES.stakingApy}% APY on your staked tokens. Rewards accrue
          continuously and can be claimed anytime.
        </p>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      <div className="card-grid card-grid-4" style={{ marginBottom: 32 }}>
        <div className="stat-card accent">
          <div className="label">Available to Stake</div>
          <div className="value">{formatTokens(demoBalance)} BTX</div>
        </div>
        <div className="stat-card success">
          <div className="label">Currently Staked</div>
          <div className="value">{formatTokens(demoStaked)} BTX</div>
        </div>
        <div className="stat-card">
          <div className="label">Pending Rewards</div>
          <div className="value" style={{ color: "var(--warning)" }}>
            {formatTokens(pendingRewards, 4)} BTX
          </div>
        </div>
        <div className="stat-card">
          <div className="label">Projected Yearly</div>
          <div className="value">{formatTokens(projectedYearly)} BTX</div>
        </div>
      </div>

      <div className="card-grid card-grid-3">
        <div className="card">
          <div className="card-header">
            <h2>
              <Lock
                size={18}
                style={{ display: "inline", marginRight: 8, verticalAlign: -3 }}
              />
              Stake Tokens
            </h2>
          </div>
          <div className="form-group">
            <label>Amount to Stake</label>
            <input
              className="form-input"
              type="number"
              placeholder="0.00"
              min="0"
              value={stakeAmount}
              onChange={(e) => setStakeAmount(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                className="btn btn-sm btn-secondary"
                onClick={() =>
                  setStakeAmount(String((demoBalance * pct) / 100))
                }
              >
                {pct}%
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-full" onClick={handleStake}>
            <TrendingUp size={16} />
            Stake Tokens
          </button>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>
              <Unlock
                size={18}
                style={{ display: "inline", marginRight: 8, verticalAlign: -3 }}
              />
              Unstake Tokens
            </h2>
          </div>
          <div className="form-group">
            <label>Amount to Unstake</label>
            <input
              className="form-input"
              type="number"
              placeholder="0.00"
              min="0"
              value={unstakeAmount}
              onChange={(e) => setUnstakeAmount(e.target.value)}
            />
          </div>
          <p
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              marginBottom: 16,
            }}
          >
            Unstaking automatically claims accumulated rewards.
          </p>
          <button className="btn btn-secondary btn-full" onClick={handleUnstake}>
            <Unlock size={16} />
            Unstake Tokens
          </button>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>
              <Gift
                size={18}
                style={{ display: "inline", marginRight: 8, verticalAlign: -3 }}
              />
              Claim Rewards
            </h2>
          </div>
          <div
            style={{
              textAlign: "center",
              padding: "24px 0",
              marginBottom: 16,
            }}
          >
            <div
              style={{
                fontSize: 36,
                fontWeight: 700,
                color: "var(--warning)",
              }}
            >
              {formatTokens(pendingRewards, 4)}
            </div>
            <div style={{ fontSize: 14, color: "var(--text-muted)" }}>
              BTX available to claim
            </div>
          </div>
          <button
            className="btn btn-success btn-full"
            onClick={handleClaim}
            disabled={pendingRewards <= 0}
          >
            <Gift size={16} />
            Claim Rewards
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h2>How Staking Works</h2>
        </div>
        <div className="card-grid card-grid-3">
          <div>
            <h3 style={{ fontSize: 15, marginBottom: 8 }}>1. Stake BTX</h3>
            <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
              Lock your BTX tokens to start earning {FEES.stakingApy}% annual
              rewards. Minimum stake: any amount.
            </p>
          </div>
          <div>
            <h3 style={{ fontSize: 15, marginBottom: 8 }}>2. Earn Rewards</h3>
            <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
              Rewards accrue every second based on your staked amount. The longer
              you stake, the more you earn.
            </p>
          </div>
          <div>
            <h3 style={{ fontSize: 15, marginBottom: 8 }}>3. Claim Anytime</h3>
            <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
              Claim rewards without unstaking, or unstake entirely to receive
              tokens plus all accumulated rewards.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
