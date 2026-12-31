"use client";
import {
  ClerkProvider,
  SignInButton,
  UserButton,
  Show,
  useAuth,
  useClerk,
} from "@clerk/nextjs";
import { createContext, useContext, useState } from "react";
import { Button, Modal } from "@/components/ui";
const enabled = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
const Session = createContext<{
  token?: () => Promise<string | null>;
  userId?: string;
  ready: boolean;
  login?: () => void;
}>({ ready: true });
export const useSession = () => useContext(Session);
function Connected({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();
  const clerk = useClerk();
  return (
    <Session.Provider
      value={{
        ready: isLoaded,
        userId: userId ?? undefined,
        login: () =>
          clerk.openSignIn({ fallbackRedirectUrl: window.location.href }),
        token: isSignedIn ? () => getToken() : undefined,
      }}
    >
      {children}
    </Session.Provider>
  );
}
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [show, set] = useState(false);
  return enabled ? (
    <ClerkProvider>
      <Connected>{children}</Connected>
    </ClerkProvider>
  ) : (
    <Session.Provider value={{ ready: true, login: () => set(true) }}>
      {children}
      <Modal title="AI tutor sign-in" open={show} close={() => set(false)}>
        <p>
          Clerk is not configured on this installation. Sign-in is only needed
          for AI assistance. All lessons, experiments and coding tools are open
          to guests.
        </p>
        <Button onClick={() => set(false)}>Continue as guest</Button>
      </Modal>
    </Session.Provider>
  );
}
export function Account({ ask = false }: { ask?: boolean }) {
  const { login } = useSession();
  const button = (
    <Button className="signin" onClick={enabled ? undefined : login}>
      {ask ? "Sign in to ask" : "Sign in"}
    </Button>
  );
  if (enabled)
    return (
      <>
        <Show when="signed-out">
          <SignInButton mode="modal">{button}</SignInButton>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </>
    );
  return button;
}
