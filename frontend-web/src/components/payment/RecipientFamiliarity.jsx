import { useState } from "react";

import {
  Users,
  ContactRound,
  UserRound,
  Lock,
  Info,
} from "lucide-react";

export default function RecipientFamiliarity({ recipient }) {
  const [showInfo, setShowInfo] = useState(false);

  const mutualCount = recipient.mutualContacts;

  const hasConnectionData =
    recipient.connectionVisibility !== "private" &&
    Number.isInteger(mutualCount) &&
    mutualCount >= 0;

  return (
    <section className="pn-familiarity">

      <div className="pn-familiarity-content">

        <div className="pn-familiarity-status">

          {recipient.isSavedContact && (
            <div className="pn-familiarity-item positive">
              <ContactRound size={22} />
              <strong>Saved contact</strong>
            </div>
          )}

          {!hasConnectionData ? (
            <div className="pn-familiarity-item neutral">
              <Lock size={22} />
              <strong>Connections unavailable</strong>
            </div>
          ) : mutualCount > 0 ? (
            <div className="pn-familiarity-item positive">
              <Users size={22} />

              <strong>
                {mutualCount} mutual{" "}
                {mutualCount === 1
                  ? "connection"
                  : "connections"}
              </strong>
            </div>
          ) : (
            <div className="pn-familiarity-item caution">
              <UserRound size={22} />
              <strong>No mutual connections</strong>
            </div>
          )}

        </div>

        <button
          type="button"
          className="pn-familiarity-info"
          onClick={() => setShowInfo(previous => !previous)}
          aria-label="About recipient connections"
          aria-expanded={showInfo}
        >
          <Info size={19} />
        </button>

      </div>

      {showInfo && (
        <div className="pn-familiarity-explanation">

          <strong>About recipient connections</strong>

          <p>
            Connections show whether a recipient is saved
            in your contacts or shares visible mutual
            contacts with you.
          </p>

          <p>
            Connections provide additional context but
            do not guarantee recipient safety.
          </p>

        </div>
      )}

    </section>
  );
}