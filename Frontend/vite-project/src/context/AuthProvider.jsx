import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { AuthContext } from "./auth";
import { SERVER_URL } from "../environment";

const TOKEN_KEY = "token";

const client = axios.create({
  baseURL: `${SERVER_URL}/api/v1/users`,
});

const authHeaders = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const checkUserSession = async () => {
      const headers = authHeaders();
      if (headers) {
        try {
          const response = await client.get("/me", { headers });
          if (!cancelled) setUser(response.data.user);
        } catch (error) {
          // Only forget the token when the server rejected it. A network
          // error or a sleeping server must not sign the user out.
          const status = error.response?.status;
          if (status === 401 || status === 404) {
            localStorage.removeItem(TOKEN_KEY);
          }
        }
      }
      if (!cancelled) setLoading(false);
    };

    checkUserSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRegister = useCallback(async (name, username, password) => {
    const response = await client.post("/register", {
      name,
      username,
      password,
    });
    // Older servers answer 200 with an error message instead of 201.
    if (response.status !== 201) {
      throw new Error(
        response.data?.message || "Could not create the account."
      );
    }
    return response.data;
  }, []);

  const handleLogin = useCallback(async (username, password) => {
    const response = await client.post("/login", { username, password });
    localStorage.setItem(TOKEN_KEY, response.data.token);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const getHistoryOfUser = useCallback(async () => {
    const headers = authHeaders();
    if (!headers) return [];
    const response = await client.get("/get_all_activity", { headers });
    return Array.isArray(response.data) ? response.data : [];
  }, []);

  const addToHistory = useCallback(async (meetingCode) => {
    const headers = authHeaders();
    // Guests have no history to write to.
    if (!headers) return null;
    return client.post("/add_to_activity", { meetingCode }, { headers });
  }, []);

  const removeFromHistory = useCallback(async (id) => {
    const headers = authHeaders();
    if (!headers) throw new Error("Not signed in.");
    return client.delete(`/activity/${encodeURIComponent(id)}`, { headers });
  }, []);

  const clearHistory = useCallback(async () => {
    const headers = authHeaders();
    if (!headers) throw new Error("Not signed in.");
    return client.delete("/activity", { headers });
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      loading,
      handleRegister,
      handleLogin,
      logout,
      getHistoryOfUser,
      addToHistory,
      removeFromHistory,
      clearHistory,
    }),
    [
      user,
      loading,
      handleRegister,
      handleLogin,
      logout,
      getHistoryOfUser,
      addToHistory,
      removeFromHistory,
      clearHistory,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
