// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import { AuthProvider } from "./context/AuthContext";
// import { Protected, GuestOnly } from "./context/Guards";
// import AuthForm from "./components/user/AuthForm";
// import AdminLogin from "./components/admin/AdminLogin";

// import UserLayout from "./pages/user/UserLayout";
// import Home from "./pages/user/Home";
// import Deposit from "./pages/user/Deposit";
// import Exchange from "./pages/user/Exchange";
// import Orders from "./pages/user/Orders";
// import Settings from "./pages/user/Settings";

// import AdminLayout from "./pages/admin/AdminLayout";
// import Dashboard from "./pages/admin/Dashbord";
// import UserManagement from "./pages/admin/UserManagemnet";
// import UserDetails from "./pages/admin/UserDetails";
// import Reports from "./pages/admin/Reports";
// import RateManagement from "./pages/admin/RateManagement";
// import PaymentQr from "./pages/admin/PaymentQr";
// import OrderManagement from "./pages/admin/OrderManagemnt";

// export default function App() {
//   return (
//     <AuthProvider>
//       <BrowserRouter>
//         <Routes>
//           <Route element={<GuestOnly />}>
//             <Route path="/login" element={<AuthForm key="login" mode="login" />} />
//             <Route path="/register" element={<AuthForm key="register" mode="register" />} />
//             <Route path="/admin/login" element={<AdminLogin />} />
//           </Route>

//           <Route element={<Protected />}>
//             <Route element={<UserLayout />}>
//               <Route path="/" element={<Home />} />
//               <Route path="/deposit" element={<Deposit />} />
//               <Route path="/exchange" element={<Exchange />} />
//               <Route path="/orders" element={<Orders />} />
//               <Route path="/settings" element={<Settings />} />
//             </Route>
//           </Route>

//           <Route element={<Protected role="admin" />}>
//             <Route path="/admin" element={<AdminLayout />}>
//               <Route index element={<Dashboard />} />
//               <Route path="rates" element={<RateManagement />} />
//               <Route path="qr" element={<PaymentQr />} />
//               <Route path="users" element={<UserManagement />} />
//               <Route path="users/:uid" element={<UserDetails />} />
//               <Route path="orders" element={<OrderManagement />} />
//               <Route path="reports" element={<Reports />} />
//             </Route>
//           </Route>

//           <Route path="*" element={<Navigate to="/" replace />} />
//         </Routes>
//       </BrowserRouter>
//     </AuthProvider>
//   );
// }

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Protected, GuestOnly } from "./context/Guards";
import AuthForm from "./components/user/AuthForm";
import AdminLogin from "./components/admin/AdminLogin";

import UserLayout from "./pages/user/UserLayout";
import Start from "./pages/user/Start";
import Welcome from "./pages/public/Welcome";
import Download from "./pages/public/Download";
import AppSettings from "./pages/admin/AppSettings";
import { isApp } from "./context/appMode";
import Deposit from "./pages/user/Deposit";
import Exchange from "./pages/user/Exchange";
import Orders from "./pages/user/Orders";
import Settings from "./pages/user/Settings";

import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashbord";
import UserManagement from "./pages/admin/UserManagemnet";
import UserDetails from "./pages/admin/UserDetails";
import Reports from "./pages/admin/Reports";
import RateManagement from "./pages/admin/RateManagement";
import PaymentQr from "./pages/admin/PaymentQr";
import OrderManagement from "./pages/admin/OrderManagemnt";
import InviteSettings from "./pages/admin/InviteSettings";
import ConfirmModal from "./components/ConfirmModal";

export default function App() {
  return (
    <AuthProvider>
<ConfirmModal />
      <BrowserRouter>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<AuthForm key="login" mode="login" />} />
            <Route path="/register" element={isApp() ? <Navigate to="/login" replace /> : <AuthForm key="register" mode="register" />} />
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/admin/login" element={<AdminLogin />} />
          </Route>

          <Route path="/download" element={<Download />} />

          <Route element={<Protected />}>
            <Route element={<UserLayout />}>
              <Route path="/" element={<Start />} />
              <Route path="/deposit" element={<Deposit />} />
              <Route path="/exchange" element={<Exchange />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          <Route element={<Protected role="admin" />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="app" element={<AppSettings />} />
              <Route path="rates" element={<RateManagement />} />
              <Route path="qr" element={<PaymentQr />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="users/:uid" element={<UserDetails />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="reports" element={<Reports />} />
              <Route path="invite" element={<InviteSettings />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      
    </AuthProvider>
  );
}