import { useNavigate } from "react-router-dom";
import { useAuth } from "@/app/auth-context";

/** Redirects guests to registration while preserving the action they intended to take. */
export function useRequireAuth() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (intentPath: string) => {
    if (user) return true;
    navigate(`/register?redirect=${encodeURIComponent(intentPath)}`);
    return false;
  };
}
