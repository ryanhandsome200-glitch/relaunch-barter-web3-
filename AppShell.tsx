import { Link, useLocation } from "react-router-dom";
import { useWallet } from "./chain-context";
import {
  LayoutDashboard,
  Wallet,
  QrCode,
  History,
  TrendingUp,
  Building2,
  Settings,
  LogOut,
  Link2,
} from "lucide-react";
import { shortenAddress } from "./constants";
import { useAppStore } from "./store";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/pay", label: "Pay / Scan", icon: QrCode },
  { href: "/history", label: "History", icon: History },
  { href: "/stake", label: "Stake", icon: TrendingUp },
  { href: "/networks", label: "Networks", icon: Building2 },
  { href: "/operator", label: "Operator", icon: Settings },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { address, isConnected, isConnecting, connect, disconnect } =
    useWallet();
  const userNetworkId = useAppStore((s) => s.userNetworkId);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>BarterChain</h1>
          <span>Cross-Network Barter Platform</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              to={href}
              className={`nav-link${pathname === href ? " active" : ""}`}
            >
              <Icon />
              {label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="wallet-badge">
            <div
              className={`wallet-dot${isConnected ? "" : " disconnected"}`}
            />
            <div className="wallet-info">
              {isConnected && address ? (
                <>
                  <div className="address">{shortenAddress(address)}</div>
                  <div className="network">Network #{userNetworkId}</div>
                </>
              ) : (
                <>
                  <div className="address">Demo Mode</div>
                  <div className="network">Connect MetaMask</div>
                </>
              )}
            </div>
            {isConnected ? (
              <button
                onClick={() => disconnect()}
                title="Disconnect"
                style={{ color: "var(--text-muted)", padding: 4 }}
              >
                <LogOut size={16} />
              </button>
            ) : (
              <button
                onClick={connect}
                disabled={isConnecting}
                title="Connect Wallet"
                style={{ color: "var(--accent-light)", padding: 4 }}
              >
                <Link2 size={16} />
              </button>
            )}
          </div>
        </div>
      </aside>

      <header className="mobile-header">
        <h1>BarterChain</h1>
        <button
          className="btn btn-sm btn-primary"
          onClick={isConnected ? () => disconnect() : connect}
          disabled={isConnecting}
        >
          {isConnected && address
            ? shortenAddress(address)
            : isConnecting
              ? "Connecting..."
              : "Connect"}
        </button>
      </header>

      <main className="main-content">
        <nav className="mobile-nav">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              to={href}
              className={`nav-link${pathname === href ? " active" : ""}`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>
        {children}
      </main>
    </div>
  );
}
