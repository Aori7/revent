import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RefreshCcw, ShieldCheck } from "lucide-react";
import AccountCard from "../components/dashboard/AccountCard";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import { bankingRequest } from "../hooks/useBankingTransactions";
import "../css/banking-flow.css";

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const data = await bankingRequest("/overview", signal);
      if (!Array.isArray(data.accounts)) throw new Error("Invalid accounts response.");
      if (!signal?.aborted) setAccounts(data.accounts);
    } catch (err) {
      if (!signal?.aborted) setError(err.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    const refresh = () => load(controller.signal);
    window.addEventListener("focus", refresh);
    return () => { controller.abort(); window.removeEventListener("focus", refresh); };
  }, [load]);

  return (
    <main className="flow-page">
      <div className="flow-shell">
        <div className="flow-page-heading">
          <div>
            <span className="flow-eyebrow">EVERYDAY BANKING</span>
            <h1>My Accounts</h1>
            <p>Balances retrieved securely from your REVENT account.</p>
          </div>
          <Link to="/transfer" className="flow-button flow-button-primary">
            Make a payment <ArrowRight size={18} />
          </Link>
        </div>
        <button type="button" className="flow-button flow-button-secondary" onClick={() => load()}>
          <RefreshCcw size={18} /> Refresh balances
        </button>
        {loading && <div className="flow-panel flow-message" role="status">Loading account details...</div>}
        {!loading && error && <div className="flow-panel flow-message" role="alert">{error}</div>}
        {!loading && !error && accounts.length === 0 && (
          <div className="flow-panel flow-message">No bank account is linked to your profile yet.</div>
        )}
        {!loading && !error && accounts.length > 0 && (
          <div className="flow-accounts-grid">
            <div>
              {accounts.map((row) => (
                <AccountCard key={row.account_id} account={{
                  type: row.account_type || "Savings Account",
                  accountNumber: String(row.account_number || ""),
                  balance: Number(row.balance),
                  lockedAmount: 0,
                }} />
              ))}
              <div className="flow-trust-note"><ShieldCheck size={19} />Your account number is masked for privacy.</div>
            </div>
            <RecentTransactions />
          </div>
        )}
      </div>
    </main>
  );
}
