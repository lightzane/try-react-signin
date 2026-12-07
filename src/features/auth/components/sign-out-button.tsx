import { Button } from "@/components/ui/button";
import { signOutUser } from "../services/auth.service";

export function SignOutButton() {
  return (
    <Button type="button" onClick={() => void signOutUser()}>
      Sign out
    </Button>
  );
}
