import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Search,
  Plus,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
} from "lucide-react";

import { demoRecipients } from "../utils/payNowRecipients";
import "../css/paynow-home.css";

const demoContacts = [
  {
    id: "alex",
    name: "Alex Tan",
    mobile: "91234567",
    category: "recent",
  },
  {
    id: "chloe",
    name: "Chloe Lee",
    mobile: "87654321",
    category: "recent",
  },
  {
    id: "chloe-contact",
    name: "Chloe Lee",
    mobile: "87654321",
    category: "contacts",
  },
  {
    id: "alex-contact",
    name: "Alex Tan",
    mobile: "91234567",
    category: "contacts",
  },
];

export default function PayNowHome() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("recent");
  const [search, setSearch] = useState("");
  const [mobile, setMobile] = useState("");

  const isValidMobile = /^[89]\d{7}$/.test(mobile);

  const registeredRecipient = isValidMobile
    ? demoRecipients[mobile]
    : null;

  const isInvalidMobile =
    mobile.length === 8 && !isValidMobile;

  const isUnregistered =
    isValidMobile && !registeredRecipient;

  const hasError = isInvalidMobile || isUnregistered;

  const filteredContacts = demoContacts.filter((contact) => {
    const query = search.trim().toLowerCase();

    return (
      contact.category === tab &&
      (
        contact.name.toLowerCase().includes(query) ||
        contact.mobile.includes(query)
      )
    );
  });

  function selectRecipient(contact) {
    navigate(
      `/transfer/paynow/send?mobile=${encodeURIComponent(
        contact.mobile
      )}`
    );
  }

  function getInitials(name) {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("");
  }

  function submit(event) {
    event.preventDefault();

    if (registeredRecipient) {
      selectRecipient({ mobile });
    }
  }

  return (
    <main className="paynow-home-page">

      {/* Page banner */}
      <header className="pn-header">
        <div className="pn-header-content">
          <div className="pn-header-text">
            <h1>PayNow</h1>
            <p>Send money instantly with PayNow.</p>
          </div>

          <Link
            to="/transfer"
            className="pn-back"
            aria-label="Back to Transfer and Pay"
          >
            <ArrowLeft size={18} />
            <span>Back</span>
          </Link>
        </div>
      </header>

      <div className="paynow-home-container">
        <h2>Send money</h2>

        <p className="pn-muted">
          Who would you like to pay?
        </p>

        {/* Mobile number entry */}
        <form onSubmit={submit}>
          <label htmlFor="pn-mobile">
            Mobile number
          </label>

          <div
            className={`pn-number ${
              hasError ? "invalid" : ""
            }`}
          >
            <span className="pn-country-code">
              +65
            </span>

            <input
              id="pn-mobile"
              type="tel"
              inputMode="numeric"
              placeholder="Enter mobile number"
              value={mobile}
              maxLength={8}
              aria-invalid={hasError}
              aria-describedby={
                hasError || registeredRecipient
                  ? "pn-lookup-feedback"
                  : undefined
              }
              onChange={(event) =>
                setMobile(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 8)
                )
              }
            />
          </div>

          {/* Automatic lookup feedback */}
          {registeredRecipient && (
            <div
              id="pn-lookup-feedback"
              className="pn-lookup-success"
              role="status"
            >
              <CheckCircle2 size={17} />
              <span>PayNow recipient found.</span>
            </div>
          )}

          {hasError && (
            <div
              id="pn-lookup-feedback"
              className="pn-lookup-error"
              role="alert"
            >
              <AlertCircle size={17} />

              <span>
                {isInvalidMobile
                  ? "Enter a valid Singapore mobile number."
                  : "No PayNow recipient found for this number."}
              </span>
            </div>
          )}

          <button
            type="submit"
            className="pn-primary"
            disabled={!registeredRecipient}
          >
            Continue
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Recent recipients */}
        <h3>Recent recipients</h3>

        <div className="pn-recent">
          {demoContacts
            .filter(
              (contact) => contact.category === "recent"
            )
            .map((contact) => (
              <button
                type="button"
                key={contact.id}
                onClick={() => selectRecipient(contact)}
              >
                <span className="paynow-home-avatar">
                  {getInitials(contact.name)}
                </span>

                {contact.name.split(" ")[0]}
              </button>
            ))}

          <button
            type="button"
            onClick={() => {
              setMobile("");
              document.getElementById("pn-mobile").focus();
            }}
          >
            <span className="paynow-home-avatar">
              <Plus size={23} />
            </span>

            New
          </button>
        </div>

        {/* Recipient search */}
        <h3>Recipients</h3>

        <div className="paynow-home-search">
          <Search size={20} />

          <input
            type="search"
            placeholder="Search name or mobile number"
            aria-label="Search recipients"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        {/* Recipient tabs */}
        <div className="paynow-home-tabs">
          {["recent", "contacts"].map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={tab === item}
              className={`paynow-home-tab ${
                tab === item ? "active" : ""
              }`}
              onClick={() => setTab(item)}
            >
              {item === "recent" ? "Recent" : "Contacts"}
            </button>
          ))}
        </div>

        {/* Recipient list */}
        {filteredContacts.map((contact) => (
          <button
            type="button"
            key={contact.id}
            className="paynow-home-recipient"
            onClick={() => selectRecipient(contact)}
          >
            <span className="paynow-home-avatar">
              {getInitials(contact.name)}
            </span>

            <span className="paynow-home-recipient-info">
              <strong>{contact.name}</strong>

              <span>
                Mobile · •••• {contact.mobile.slice(-4)}
              </span>
            </span>

            <ChevronRight size={20} />
          </button>
        ))}

        {!filteredContacts.length && (
          <p className="pn-muted">
            No recipients found.
          </p>
        )}
      </div>
    </main>
  );
}