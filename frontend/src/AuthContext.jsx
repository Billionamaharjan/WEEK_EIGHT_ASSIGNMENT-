import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setToken, setUnauthorizedHandler } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ token: null, user: null });

  const logout = useCallback(() => {
    setToken(null);
    setSession({ token: null, user: null });
  }, []);

  const start = useCallback((data) => {
    setToken(data.token); // set synchronously so the next request is already authorized
    setSession({ token: data.token, user: data.user });
  }, []);

  const login = useCallback(async (creds) => start(await api.login(creds)), [start]);
  const register = useCallback(async (creds) => start(await api.register(creds)), [start]);

  // Any 401 from a protected request signs the user out, which the route guard turns into a redirect.
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  const value = useMemo(
    () => ({ user: session.user, isAuthenticated: Boolean(session.token), login, register, logout }),
    [session, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
