import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { publishCode } from "../../service/authService";
import { isApp } from "../../context/appMode";
import Home from "./Home";

export default function Start() {
  useEffect(() => { publishCode(); }, []);
  if (!isApp() && sessionStorage.getItem("showDownload")) return <Navigate to="/download" replace />;
  return <Home />;
}
