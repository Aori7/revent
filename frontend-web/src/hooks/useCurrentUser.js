import { useEffect, useState } from "react";
import { getCurrentUser } from "../services/authApi";

export default function useCurrentUser() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const token = sessionStorage.getItem("reventAccessToken");
    if (!token) return;
    getCurrentUser(token, controller.signal)
      .then((result) => setUser(result.user ?? null))
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });
    return () => controller.abort();
  }, []);

  const fullName = user?.full_name?.trim() || "";
  const firstName = fullName.split(/\s+/)[0] || "";
  const initial = firstName.charAt(0).toUpperCase() || "?";
  return { user, fullName, firstName, initial, error };
}
