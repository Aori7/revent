import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import PageBanner from "../components/common/PageBanner";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useRiri } from "../context/RiriContext";
import { getRecipientMessage } from "../utils/ririMessages";
import RecipientFamiliarity from "../components/payment/RecipientFamiliarity";

import useTransactionRisk from "../hooks/useTransactionRisk";
import { saveRiskAssessment } from "../utils/riskSession";
import { saveDraft } from "../utils/demoSession";
import { getPaynowAccount } from "../services/paynowApi";
import { demoRecipients } from "../utils/payNowRecipients";

import "../css/paynow-transfer.css";

export default function PayNowTransfer() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { assess } = useTransactionRisk();
  const { showRiriMessage, dismissRiriMessage } = useRiri();
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [bankAccount, setBankAccount] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(true);
  useEffect(() => {
    let active = true;
    getPaynowAccount().then(account => { if(active) setBankAccount(account); })
      .catch(err => { if(active) setError(err.message); })
      .finally(() => { if(active) setBalanceLoading(false); });
    return () => { active = false; };
  }, []);

  // Automatically retrieve the selected recipient.
  const mobile = searchParams.get("mobile") || "";

  const isValidMobile = /^[89]\d{7}$/.test(mobile);

  const foundRecipient = isValidMobile ? demoRecipients[mobile] : null;

  const recipient = foundRecipient
    ? {
        ...foundRecipient,
        mobile,
      }
    : null;
  // Riri's contextual recipient advice
  useEffect(() => {
    if (!foundRecipient) return;

    const advice = getRecipientMessage(foundRecipient);

    if (!advice) return;

    const timer = setTimeout(() => {
      showRiriMessage({
        ...advice,
        duration: 12000,
      });
    }, 800);

    return () => {
      clearTimeout(timer);
      dismissRiriMessage();
    };
  }, [mobile, foundRecipient, showRiriMessage, dismissRiriMessage]);
  const value = Number(amount);

  const isValidAmount =
    Number.isFinite(value) &&
    value > 0 &&
    /^\d+(\.\d{1,2})?$/.test(amount) &&
    bankAccount !== null &&
    value <= Number(bankAccount.balance);

  // Validate and assess transaction risk.
  function submit(event) {
    event.preventDefault();

    if (!recipient) {
      setError("Please select a registered PayNow recipient.");
      return;
    }

    if (!isValidAmount || balanceLoading) {
      setError("Enter a valid amount within your available balance.");
      return;
    }

    try {
      // Save payment draft.
      const draft = saveDraft({
        transferType: "paynow",
        recipientName: recipient.maskedName,
        recipientNumber: recipient.mobile,
        amount: value,
        reference,
      });

      // Calculate transaction risk.
      const riskResult = assess(draft, {
        isNewRecipient: recipient.isNewRecipient,
      });

      // Store risk assessment.
      saveRiskAssessment(draft, riskResult);

      console.log("PayNow Risk Assessment:", riskResult);

      setError("");

      // Navigate according to risk level.
      if (riskResult.level === "low") {
        navigate("/transfer/confirmation");
      } else {
        navigate("/transfer/review");
      }
    } catch (err) {
      setError(err.message || "Unable to continue payment.");
    }
  }

  return (
    <main className="paynow-page">
      {/* Page banner */}
      <PageBanner
        title="PayNow"
        subtitle="Send money instantly with PayNow."
        backTo="/transfer/paynow"
      />

      <div className="paynow-container">
        {/* Invalid recipient */}
        {!recipient ? (
          <section className="pn-invalid-recipient">
            <div className="pn-invalid-icon">
              <AlertCircle size={30} />
            </div>

            <h2>Recipient not found</h2>

            <p>
              No PayNow recipient was found for this mobile number. Please check
              the number and try again.
            </p>

            <Link to="/transfer/paynow" className="pn-primary">
              <ArrowLeft size={18} />
              Choose another recipient
            </Link>
          </section>
        ) : (
          <form className="paynow-card" onSubmit={submit}>
            {/* Recipient information */}
            <div className="paynow-recipient-result">
              <p className="pn-recipient-label">Sending money to</p>

              <h2>{recipient.maskedName}</h2>

              <div className="pn-recipient-mobile">
                <span>+65 •••• {recipient.mobile.slice(-4)}</span>

                <Link to="/transfer/paynow">Change</Link>
              </div>

              <span className="pn-found">
                <CheckCircle2 size={16} />
                Registered with PayNow
              </span>
            </div>

            {/* Recipient familiarity */}
            <RecipientFamiliarity recipient={recipient} />

            {/* Amount */}
            <div className="pn-amount">
              <label htmlFor="paynow-amount">Enter amount</label>

              <div className="pn-amount-input">
                <span>SGD</span>

                <input
                  id="paynow-amount"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  onChange={(event) => {
                    const input = event.target.value;

                    if (/^\d*(\.\d{0,2})?$/.test(input)) {
                      setAmount(input);
                      setError("");
                    }
                  }}
                  required
                />
              </div>

              {bankAccount && value > Number(bankAccount.balance) && (
                <p className="paynow-error" role="alert">
                  Amount exceeds your available balance.
                </p>
              )}
            </div>

            {/* Funding account */}
            <div className="pn-account">
              <div className="pn-account-row">
                <span>Pay from</span>
                <strong>REVENT Savings</strong>
              </div>

              <div className="pn-account-row">
                <span>Available balance</span>

                <strong>
                  SGD{" "}
                  {Number(bankAccount?.balance ?? 0).toLocaleString("en-SG", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </strong>
              </div>
            </div>

            {/* Payment reference */}
            <label htmlFor="paynow-reference">
              Payment reference <span className="pn-optional">(optional)</span>
            </label>

            <input
              id="paynow-reference"
              type="text"
              placeholder="Add a note"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              maxLength={120}
            />

            {/* Error message */}
            {error && (
              <p className="paynow-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="pn-primary"
              type="submit"
              disabled={!isValidAmount || balanceLoading}
            >
              Continue
              <ArrowRight size={18} />
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
