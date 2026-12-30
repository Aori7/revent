import useCurrentUser from "../hooks/useCurrentUser";
import "../css/nav/navbar.css";
import ReventLogo from "./ReventLogo.jsx";
import RiriHead from "../assets/riri/idle-head.png";
import { NavLink } from "react-router-dom";
import {
  Search,
  CircleHelp,
  Bell,
  ChevronDown,
  LogOut,
  Bot,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { logoutCustomer } from "../services/authApi";

function Navbar() {
  const navigate = useNavigate();
  const { firstName, initial } = useCurrentUser();

  const handleLogout = async () => {
    const token = sessionStorage.getItem("reventAccessToken");

    try {
      if (token) {
        await logoutCustomer(token);
      }
    } catch (error) {
      console.error("Logout failed:", error.message);
    } finally {
      // Remove the customer's stored login session
      sessionStorage.removeItem("reventAccessToken");
      sessionStorage.removeItem("reventDemoLogin");

      // Redirect to Login page
      navigate("/login", { replace: true });
    }
  };
  return (
    <header className="navbar">
      {/* TOP NAVIGATION */}
      <div className="navbar-top">
        {/* Branding */}
        <div className="navbar-brand">
          <ReventLogo />

          <span className="navbar-brand-divider"></span>

          <span className="navbar-brand-label">Online Banking</span>
        </div>

        {/* Right-side controls */}
        <div className="navbar-controls">
          <div className="navbar-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search banking"
              aria-label="Search banking"
            />
          </div>

          <button
            className="navbar-icon-button"
            type="button"
            aria-label="Help"
          >
            <CircleHelp size={20} />
          </button>

          <button
            className="navbar-icon-button"
            type="button"
            aria-label="Notifications"
          >
            <Bell size={20} />
          </button>

          <button className="navbar-profile" type="button">
            <span className="navbar-avatar">{initial}</span>
            <span>{firstName || "Account"}</span>
            <ChevronDown size={15} />
          </button>

          <button
            type="button"
            className="navbar-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* BOTTOM NAVIGATION */}
      <nav className="navbar-bottom" aria-label="Main navigation">
        <div className="navbar-links">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/accounts">Accounts</NavLink>
          <NavLink to="/transfer">Transfer & Pay</NavLink>
          <NavLink to="/cards">Cards</NavLink>
          <NavLink to="/rewards">Rewards</NavLink>
          <NavLink to="/more">More</NavLink>
        </div>

        <NavLink to="/scam-chatbot" className="navbar-chatbot">
          <img src={RiriHead} alt="" className="navbar-riri-icon" />

          <span>Riri AI</span>
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;
