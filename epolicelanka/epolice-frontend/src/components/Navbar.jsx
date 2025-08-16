import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../Context/AuthContext";
import { useTranslation } from "react-i18next";
import logo from "../assets/favicon/android-chrome-192x192.png";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [lang, setLang] = useState(localStorage.getItem("language") || "en");

  const handleLogout = async () => {
    await logout();
    setAccountOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setLang(lng);
    localStorage.setItem("language", lng);
  };

  const AccountDropdown = ({ mobile = false }) => (
    <div
      className={`${
        mobile
          ? "bg-white text-black rounded shadow mt-2"
          : "absolute top-full right-0 bg-white text-black rounded shadow mt-2 z-10"
      } min-w-[140px]`}
    >
      {!isAuthenticated ? (
        <>
          <Link
            to="/login"
            className="block px-4 py-2 hover:bg-gray-100"
            onClick={() => {
              setAccountOpen(false);
              setMenuOpen(false);
            }}
          >
            {t("navbar.login")}
          </Link>
          <Link
            to="/signup"
            className="block px-4 py-2 hover:bg-gray-100"
            onClick={() => {
              setAccountOpen(false);
              setMenuOpen(false);
            }}
          >
            {t("navbar.signup")}
          </Link>
        </>
      ) : (
        <>
          <div className="px-4 py-2 border-b border-gray-300">
            {t("navbar.hello")}, {user?.username || "User"}
          </div>
          <button
            onClick={handleLogout}
            className="block w-full text-left px-4 py-2 hover:bg-gray-100"
          >
            {t("navbar.logout")}
          </button>
        </>
      )}
    </div>
  );

  return (
    <nav className="bg-blue-700 text-white px-6 py-4 shadow-md">
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-bold"
          onClick={() => setMenuOpen(false)}
        >
          <img src={logo} alt="Logo" className="h-8 w-8 rounded" />
          EPolice Lanka
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-6 items-center text-sm">
          <Link to="/">{t("navbar.home")}</Link>
          <Link to="/guidance">{t("navbar.guidance")}</Link>
          <Link to="/complaint">{t("navbar.complaint")}</Link>
          <Link to="/track">{t("navbar.track")}</Link>
          <Link to="/pay-fine">{t("navbar.fine")}</Link>
          <Link to="/clearance">{t("navbar.clearance")}</Link>

          {/* Language */}
          <select
            value={lang}
            onChange={(e) => changeLanguage(e.target.value)}
            className="bg-white text-black px-2 py-1 rounded"
          >
            <option value="en">English</option>
            <option value="si">සිංහල</option>
            <option value="ta">தமிழ்</option>
          </select>

          {/* Account */}
          <div className="relative">
            <button
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex items-center gap-1"
            >
              {t("navbar.account")} ▾
            </button>
            {accountOpen && <AccountDropdown />}
          </div>
        </div>

        {/* Mobile Hamburger */}
        <div className="md:hidden">
          <button onClick={() => setMenuOpen((prev) => !prev)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          menuOpen ? "max-h-screen mt-4" : "max-h-0"
        }`}
      >
        <div className="flex flex-col gap-3 text-sm">
          <Link to="/" onClick={() => setMenuOpen(false)}>
            {t("navbar.home")}
          </Link>
          <Link to="/guidance" onClick={() => setMenuOpen(false)}>
            {t("navbar.guidance")}
          </Link>
          <Link to="/complaint" onClick={() => setMenuOpen(false)}>
            {t("navbar.complaint")}
          </Link>
          <Link to="/track" onClick={() => setMenuOpen(false)}>
            {t("navbar.track")}
          </Link>
          <Link to="/pay-fine" onClick={() => setMenuOpen(false)}>
            {t("navbar.fine")}
          </Link>
          <Link to="/clearance" onClick={() => setMenuOpen(false)}>
            {t("navbar.clearance")}
          </Link>

          {/* Language Selector */}
          <select
            value={lang}
            onChange={(e) => changeLanguage(e.target.value)}
            className="bg-white text-black px-2 py-1 rounded"
          >
            <option value="en">English</option>
            <option value="si">සිංහල</option>
            <option value="ta">தமிழ்</option>
          </select>

          {/* Mobile Account Dropdown */}
          <div>
            <button
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex items-center gap-1"
            >
              {t("navbar.account")} ▾
            </button>
            {accountOpen && <AccountDropdown mobile />}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
