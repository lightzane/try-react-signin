import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "../services/auth.service";

export function SignInButton() {
  return (
    <Button type="button" onClick={() => void signInWithGoogle()}>
      Sign in with Google
    </Button>
  );
}
