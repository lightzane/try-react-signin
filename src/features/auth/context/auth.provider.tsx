import { useEffect, useState, type ReactNode } from "react";

import { subscribeToAuth } from "../services/auth.service";
import { AuthContext, type AuthState } from "./auth.context";

interface Props {
  children: ReactNode;
}

export function AuthProvider({ children }: Props) {
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => subscribeToAuth((user) => setState({ user, loading: false })), []);

  // React 18: use <AuthContext.Provider value={state}>
  return <AuthContext value={state}>{children}</AuthContext>;
}
