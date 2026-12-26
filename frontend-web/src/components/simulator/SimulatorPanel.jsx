import {
  PhoneCall,
  MonitorUp,
  ShieldAlert,
  Smartphone,
  Zap,
  RotateCcw,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { setRestriction } from "../../utils/demoSession";
import usePaymentRestriction from "../../utils/usePaymentRestriction";

import { useSimulator } from "../../context/SimulatorContext";

const riskOptions = [
  {
    key: "isOnCall",
    label: "Active Phone Call",
    icon: PhoneCall,
  },
  {
    key: "isScreenSharing",
    label: "Screen Sharing",
    icon: MonitorUp,
  },
  {
    key: "hasScamReports",
    label: "Suspicious Recipient",
    icon: ShieldAlert,
  },
  {
    key: "isUnfamiliarDevice",
    label: "Unrecognised Device",
    icon: Smartphone,
  },
  {
    key: "hasRapidTransfers",
    label: "Rapid Transactions",
    icon: Zap,
  },
];

export default function SimulatorPanel() {
  const restriction = usePaymentRestriction();
  const [moneyAmount, setMoneyAmount] = useState('500');
  const [moneyBusy, setMoneyBusy] = useState(false);
  const [moneyMessage, setMoneyMessage] = useState('');
  async function adjustMoney(direction) {
    setMoneyBusy(true); setMoneyMessage('');
    try {
      const token = sessionStorage.getItem('reventAccessToken');
      if (!token) throw new Error('Please log in again.');
      const overview = await fetch('/api/banking/overview', {headers:{Authorization:`Bearer ${token}`},cache:'no-store'});
      const overviewData = await overview.json();
      if (!overview.ok) throw new Error(overviewData.error || 'Unable to load account.');
      const accountId = Number(overviewData.accounts?.[0]?.account_id);
      if (!Number.isSafeInteger(accountId)) throw new Error('No bank account found.');
      const response = await fetch('/api/simulator/money', {
        method:'POST', headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
        body:JSON.stringify({accountId,amount:moneyAmount,direction})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Adjustment failed.');
      setMoneyMessage(`Saved! New balance: S$${Number(result.balance).toFixed(2)}`);
      window.dispatchEvent(new Event('revent-balance-updated'));
    } catch (error) { setMoneyMessage(error.message); }
    finally { setMoneyBusy(false); }
  }


  const { triggers, toggleTrigger, resetTriggers } = useSimulator();
  const [callerNumber, setCallerNumber] = useState(
    () => sessionStorage.getItem("reventSimulatedCaller") || "",
  );

  function updateCallerNumber(value) {
    setCallerNumber(value);
    sessionStorage.setItem("reventSimulatedCaller", value);
    window.dispatchEvent(new Event("revent-caller-change"));
  }
  return (
    <div className="simulator-panel">
      <div className="simulator-panel-header">
        <h2>Simulation Controls</h2>
      </div>

      <p className="simulator-description">
        Simulate different banking conditions to test REVENT's security
        features.
      </p>

      <section className="simulator-money-controls" style={{padding:16,border:'1px solid #ddd',borderRadius:12,marginBottom:20}}>
        <h3><Wallet size={20} style={{verticalAlign:'middle'}} /> Simulated GIRO</h3>
        <p>These adjustments are saved in Supabase. No real money moves.</p>
        <label htmlFor="simulator-money-amount">Amount (SGD)</label>
        <input id="simulator-money-amount" inputMode="decimal" value={moneyAmount}
          onChange={e=>setMoneyAmount(e.target.value)} placeholder="500.00"
          style={{width:'100%',padding:10,margin:'8px 0'}} />
        <div style={{display:'flex',gap:8}}>
          <button type="button" disabled={moneyBusy} onClick={()=>adjustMoney('CREDIT')}>Add Money</button>
          <button type="button" disabled={moneyBusy} onClick={()=>adjustMoney('DEBIT')}>Remove Money</button>
        </div>
        {moneyMessage && <p role="status">{moneyMessage}</p>}
      </section>
      <label htmlFor="payment-restriction">Payment restriction (demo)</label>

      <select
        id="payment-restriction"
        value={restriction}
        onChange={(event) => setRestriction(event.target.value)}
      >
        <option value="">None</option>
        <option>High-risk payment restriction</option>
        <option>Cooling-off period active</option>
      </select>
      <div style={{ marginBottom: 16 }}>
        <label htmlFor="simulated-caller">Simulated Caller Number</label>

        <input
          id="simulated-caller"
          type="tel"
          value={callerNumber}
          onChange={(e) => updateCallerNumber(e.target.value)}
          placeholder="e.g. 91234567"
          style={{
            width: "100%",
            padding: 10,
            marginTop: 8,
            borderRadius: 8,
            border: "1px solid #ddd",
          }}
        />
      </div>
      <div className="simulator-options">
        {riskOptions.map(({ key, label, icon: Icon }) => (
          <label key={key} className="simulator-option">
            <Icon size={25} />

            <span>{label}</span>

            <input
              type="checkbox"
              checked={triggers[key]}
              onChange={() => toggleTrigger(key)}
              aria-label={label}
            />
          </label>
        ))}
      </div>

      <button type="button" className="simulator-reset" onClick={resetTriggers}>
        <RotateCcw size={18} />
        Reset Risk Triggers
      </button>
    </div>
  );
}
