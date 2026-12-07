# Google Sign-In: React + Vite + TypeScript + Firebase

Result: sign in with Google, stay signed in on refresh, sign out. No backend.

**Start with:** a running Vite + React + TS app with the `@` → `src` alias.

---

## 1. Firebase setup

1. Open [console.firebase.google.com](https://console.firebase.google.com) → **Create a project** (Analytics off).
2. **Project settings → General → Your apps → `</>`** → register a web app (skip Hosting) → copy `apiKey`, `authDomain`, `projectId`, `appId`.
3. **Build → Authentication → Get started → Sign-in method → Google → Enable.** Set a public-facing name and support email → **Save**.
4. **Authentication → Settings → Authorized domains**: `localhost` is already there. Hostnames only, no port.
5. **Only if the API key is restricted** (GCP → APIs & Services → Credentials → _Browser key_ → Website restrictions): add
   ```
   http://localhost:<PORT>/*
   https://<PROJECT_ID>.firebaseapp.com/*
   ```
   Not restricted? Skip.

> Firebase creates the OAuth client and redirect URI for you. Do not create them in Google Cloud.

---

## 2. Install

```bash
pnpm add firebase
```

## 3. Env

**`.env.local`** (git-ignored by the Vite template)

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

**`src/vite-env.d.ts`**

```ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_FIREBASE_APP_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

Restart `pnpm dev` after editing env files.

---

## 4. Code

```
src/
├── app/
│   └── app.tsx
├── config/
│   └── firebase.ts
├── features/
│   └── auth/
│       ├── components/
│       │   ├── sign-in-button.tsx
│       │   └── sign-out-button.tsx
│       ├── context/
│       │   ├── auth.context.ts
│       │   └── auth-provider.tsx
│       ├── hooks/
│       │   └── use-auth.ts
│       ├── services/
│       │   └── auth.service.ts
│       └── index.ts
├── main.tsx
└── vite-env.d.ts
```

**`src/config/firebase.ts`**

```ts
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
```

**`src/features/auth/services/auth.service.ts`**

```ts
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { auth, googleProvider } from "@/config/firebase";

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

export const signOutUser = () => signOut(auth);

export const subscribeToAuth = (callback: (user: User | null) => void) =>
  onAuthStateChanged(auth, callback);
```

**`src/features/auth/context/auth.context.ts`**

```ts
import { createContext } from "react";
import type { User } from "firebase/auth";

export interface AuthState {
  user: User | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthState | undefined>(undefined);
```

**`src/features/auth/context/auth-provider.tsx`**

```tsx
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
```

**`src/features/auth/hooks/use-auth.ts`**

```ts
import { useContext } from "react";
import { AuthContext } from "../context/auth.context";

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
```

**`src/features/auth/components/sign-in-button.tsx`**

```tsx
import { signInWithGoogle } from "../services/auth.service";

export function SignInButton() {
  return (
    <button type="button" onClick={() => void signInWithGoogle()}>
      Sign in with Google
    </button>
  );
}
```

**`src/features/auth/components/sign-out-button.tsx`**

```tsx
import { signOutUser } from "../services/auth.service";

export function SignOutButton() {
  return (
    <button type="button" onClick={() => void signOutUser()}>
      Sign out
    </button>
  );
}
```

**`src/features/auth/index.ts`** (public API of the feature)

```ts
export { SignInButton } from "./components/sign-in-button";
export { SignOutButton } from "./components/sign-out-button";
export { AuthProvider } from "./context/auth.provider";
export { useAuth } from "./hooks/use-auth";
```

**`src/app/app.tsx`**

```tsx
import { SignInButton, SignOutButton, useAuth } from "@/features/auth";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <p>Loading...</p>;

  if (!user) return <SignInButton />;

  return (
    <>
      <p>Hello, {user.displayName}</p>
      <SignOutButton />
    </>
  );
}
```

**`src/main.tsx`**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/app/app";
import { AuthProvider } from "@/features/auth";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);
```

---

## 5. Test

```bash
pnpm dev
```

Sign in → see your name → refresh (still signed in) → sign out.

| Problem                                 | Fix                                                                                    |
| --------------------------------------- | -------------------------------------------------------------------------------------- |
| `auth/unauthorized-domain`              | Add the hostname in Authentication → Settings → Authorized domains                     |
| `auth/permission-denied-on-the-service` | API key is restricted: do step 1.5, with the exact port                                |
| "Access blocked"                        | GCP → Google Auth Platform → Audience → **Publish app** (or add yourself as test user) |
