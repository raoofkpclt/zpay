import logo from "../assets/logo/login-logo.png";
import logo2x from "../assets/logo/login-logo@2x.png";
import logo3x from "../assets/logo/login-logo@3x.png";

export default function Logo({ className = "w-40 sm:w-48" }: { className?: string }) {
  return (
    <img src={logo} srcSet={`${logo2x} 2x, ${logo3x} 3x`} alt="ZPay"
      className={`mx-auto block h-auto ${className}`} />
  );
}