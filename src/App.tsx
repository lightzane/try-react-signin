import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SignInButton, SignOutButton, useAuth } from "@/features/auth";

export default function App() {
  const { user, loading } = useAuth();

  if (loading)
    return <p className="flex min-h-svh w-full items-center justify-center">Loading...</p>;

  return (
    <div className="flex min-h-svh w-full items-center justify-center">
      {!user ? (
        <SignInButton />
      ) : (
        <div className="flex flex-col items-center gap-y-5">
          <p>Hello, {user.displayName}</p>
          <Avatar>
            {/* 
              There are times that the Google Avatar will not show up in localhost.

              Google's https://googleusercontent.com servers often reject
              requests coming from localhost or unrecognized domains unless 
              you strip the Referer header. 

              Thus, Add referrerPolicy="no-referrer"
            */}
            <AvatarImage src={user.photoURL ?? undefined} referrerPolicy="no-referrer" />
            <AvatarFallback>{user.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <SignOutButton />
        </div>
      )}
    </div>
  );
}
