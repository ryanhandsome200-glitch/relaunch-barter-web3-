import { Routes, Route } from "react-router-dom";
import AppShell from "./AppShell";
import DashboardPage from "./DashboardPage";
import WalletPage from "./WalletPage";
import PayPage from "./PayPage";
import HistoryPage from "./HistoryPage";
import StakePage from "./StakePage";
import OperatorPage from "./OperatorPage";
import NetworksPage from "./NetworksPage";

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/pay" element={<PayPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/stake" element={<StakePage />} />
        <Route path="/operator" element={<OperatorPage />} />
        <Route path="/networks" element={<NetworksPage />} />
      </Routes>
    </AppShell>
  );
}
