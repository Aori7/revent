import {
  Users,
  ContactRound,
  UserRound,
  Lock,
  Info,
} from "lucide-react";

export default function RecipientFamiliarity({ recipient }) {
  const mutualCount = recipient.mutualContacts;

  const hasConnectionData =
    recipient.connectionVisibility !== "private" &&
    Number.isInteger(mutualCount) &&
    mutualCount >= 0;

  return (
    <section className="pn-familiarity">
      <div className="pn-familiarity-header">
        <Users size={20} />

        <h3>Recipient connections</h3>

        <span
          className="pn-familiarity-info"
          title="Connections indicate familiarity, not recipient safety."
        >
          <Info size={18} />
        </span>
      </div>

      {/* Saved contact */}
      {recipient.isSavedContact && (
        <div className="pn-familiarity-item positive">
          <ContactRound size={22} />

          <div>
            <strong>Saved contact</strong>
          </div>
        </div>
      )}

      {/* Recipient connections */}
      {!hasConnectionData ? (
        <div className="pn-familiarity-item neutral">
          <Lock size={22} />

          <div>
            <strong>Connections unavailable</strong>
            <p>Private or unavailable.</p>
          </div>
        </div>
      ) : mutualCount > 0 ? (
        <div className="pn-familiarity-item positive">
          <Users size={22} />

          <div>
            <strong>
              {mutualCount} mutual{" "}
              {mutualCount === 1
                ? "connection"
                : "connections"}
            </strong>
          </div>
        </div>
      ) : (
        <div className="pn-familiarity-item caution">
          <UserRound size={22} />

          <div>
            <strong>No mutual connections</strong>
          </div>
        </div>
      )}
    </section>
  );
}