import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Role, User } from "../types";
import { users } from "../data/mock";
interface Auth {
  user: User | null;
  login: (role: Role, remember?: boolean) => void;
  logout: () => void;
}
const AuthContext = createContext<Auth | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const role =
      localStorage.getItem("examflow.role") ||
      sessionStorage.getItem("examflow.role");
    return role && Object.hasOwn(users, role) ? users[role as Role] : null;
  });
  const login = (role: Role, remember = false) => {
    localStorage.removeItem("examflow.role");
    sessionStorage.removeItem("examflow.role");
    (remember ? localStorage : sessionStorage).setItem("examflow.role", role);
    setUser(users[role]);
  };
  const logout = () => {
    localStorage.removeItem("examflow.role");
    sessionStorage.removeItem("examflow.role");
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const v = useContext(AuthContext);
  if (!v) throw Error("AuthProvider absent");
  return v;
}
