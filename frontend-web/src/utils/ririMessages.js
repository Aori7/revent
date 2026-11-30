export function getRecipientMessage(recipient) {
  if (!recipient) return null;

  const mutualCount = recipient.mutualContacts;

  const hasConnectionData =
    recipient.connectionVisibility !== "private" &&
    Number.isInteger(mutualCount) &&
    mutualCount >= 0;

  if (recipient.isSavedContact) {
    return {
      message:
        "Paying someone familiar? Stay alert if their request seems unusual.",
      emotion: "friendly",
    };
  }

  if (!hasConnectionData) {
    return {
      message:
        "Can't check their connections? Make sure you know who you're paying.",
      emotion: "thoughtful",
    };
  }

  if (mutualCount > 0) {
    return {
      message:
        "You share a few connections! Still, make sure you're paying the right person.",
      emotion: "happy",
    };
  }

  return {
    message:
      "New face? Let's make sure you know who you're paying.",
    emotion: "curious",
  };
}