// import { Navigate, Outlet } from "react-router-dom";
// import { useAuth } from "./AuthContext";
// import { HOME_BY_ROLE, type Role } from "../service/authService";

// const Loading = () => <p className="p-6">Loading…</p>;

// export function Protected({ role = "user" }: { role?: Role }) {
//   const { profile, loading } = useAuth();
//   if (loading) return <Loading />;
//   if (!profile) return <Navigate to={role === "admin" ? "/admin/login" : "/login"} replace />;
//   if (profile.role !== role) return <Navigate to={HOME_BY_ROLE[profile.role]} replace />;
//   return <Outlet />;
// }

// export function GuestOnly() {
//   const { profile, loading } = useAuth();
//   if (loading) return <Loading />;
//   if (profile) return <Navigate to={HOME_BY_ROLE[profile.role]} replace />;
//   return <Outlet />;
// }

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { isApp } from "./appMode";
import { HOME_BY_ROLE, type Role } from "../service/authService";

const Loading = () => <p className="p-6">Loading…</p>;

export function Protected({ role = "user" }: { role?: Role }) {
  const { profile, loading } = useAuth();
  if (loading) return <Loading />;
  if (!profile) return <Navigate to={role === "admin" ? "/admin/login" : isApp() ? "/login" : "/welcome"} replace />;
  if (profile.role !== role) return <Navigate to={HOME_BY_ROLE[profile.role]} replace />;
  return <Outlet />;
}

export function GuestOnly() {
  const { profile, loading } = useAuth();
  if (loading) return <Loading />;
  if (profile) return <Navigate to={HOME_BY_ROLE[profile.role]} replace />;
  return <Outlet />;
}
