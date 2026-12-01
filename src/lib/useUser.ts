import { useCurrentUser } from "@/services/auth.service";
/** Inside guarded layouts the session user is guaranteed. */
export function useUser() {
  const u = useCurrentUser();
  if (!u) throw new Error("No demo session");
  return u;
}
