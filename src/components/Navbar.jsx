import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  MapPin,
  Search,
  X,
  Menu,
  ChevronDown,
  Navigation,
  Check,
  Zap,
  LogOut,
  User,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useLocation } from "../context/LocationContext";
import { useAuth } from "../context/AuthContext";
import SignInModal from "./SignInModal";
import OffersModal from "./OffersModal";
import HelpModal from "./HelpModal";

const CITY_ICONS = {
  Bengaluru: "🌆",
  Mumbai: "🌃",
  Delhi: "🏛️",
  Hyderabad: "🕌",
  Chennai: "🌊",
  Pune: "🌿",
};

const Navbar = () => {
  const { totalItems } = useCart();
  const { selectedCity, setSelectedCity, cities } = useLocation();
  const { user, isLoggedIn, logout, login } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Which panel is open: null | 'signin' | 'offers' | 'help'
  const [activePanel, setActivePanel] = useState(null);

  const modalRef = useRef(null);
  const userDropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close location modal on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        setLocationModalOpen(false);
        setCitySearch("");
      }
    };
    if (locationModalOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [locationModalOpen]);

  // Close user dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (
        userDropdownRef.current &&
        !userDropdownRef.current.contains(e.target)
      ) {
        setUserDropdownOpen(false);
      }
    };
    if (userDropdownOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [userDropdownOpen]);

  // Close mobile menu on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const handleCitySelect = (city) => {
    setSelectedCity(city);
    setLocationModalOpen(false);
    setCitySearch("");
    navigate("/");
  };

  const filteredCities = cities.filter((c) =>
    c.toLowerCase().includes(citySearch.toLowerCase()),
  );

  const closePanel = () => setActivePanel(null);

  return (
    <>
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="content-container">
          {/* ── Desktop Row ── */}
          <div className="flex items-center h-[70px] gap-6">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2 flex-shrink-0 group"
            >
              <div className="w-10 h-10 bg-[#fc8019] rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <Zap size={20} className="text-white fill-white" />
              </div>
              <div className="hidden sm:flex flex-col leading-none">
                <span className="font-black text-[18px] tracking-tight text-[#282c3f]">
                  Deli<span className="text-[#fc8019]">sh</span>
                </span>
                <span className="text-[9px] text-gray-400 font-semibold tracking-widest uppercase">
                  Food Delivery
                </span>
              </div>
            </Link>

            {/* Location Picker */}
            <button
              id="location-btn"
              onClick={() => setLocationModalOpen(true)}
              className="hidden md:flex items-center gap-2 flex-shrink-0 group cursor-pointer pl-4 border-l border-gray-200"
            >
              <MapPin size={18} className="text-[#fc8019] flex-shrink-0" />
              <div className="flex flex-col items-start">
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                  Delivering to
                </span>
                <div className="flex items-center gap-0.5">
                  <span className="text-[13px] font-extrabold text-[#282c3f] group-hover:text-[#fc8019] transition-colors border-b-2 border-[#282c3f] group-hover:border-[#fc8019] pb-px">
                    {selectedCity}
                  </span>
                  <ChevronDown
                    size={14}
                    className="text-[#282c3f] group-hover:text-[#fc8019] transition-colors"
                  />
                </div>
              </div>
            </button>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="flex-1 hidden md:flex min-w-0"
            >
              <div className="relative w-full">
                <Search
                  size={17}
                  className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${searchFocused ? "text-[#fc8019]" : "text-gray-400"}`}
                />
                <input
                  id="navbar-search"
                  type="text"
                  placeholder="Search for restaurants and food..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className="w-full pl-11 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-[#fc8019] focus:bg-white focus:shadow-[0_0_0_3px_rgba(252,128,25,0.1)] transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-gray-200 transition-colors"
                  >
                    <X size={14} className="text-gray-400" />
                  </button>
                )}
              </div>
            </form>

            {/* Right side nav items */}
            <div className="flex items-center gap-1 flex-shrink-0 ml-auto md:ml-0">
              {/* Offers */}
              <button
                id="offers-btn"
                onClick={() => setActivePanel("offers")}
                className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#282c3f] hover:text-[#fc8019] hover:bg-orange-50 transition-all"
              >
                <span>Offers</span>
                <span className="bg-[#fc8019] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  NEW
                </span>
              </button>

              {/* Help */}
              <button
                id="help-btn"
                onClick={() => setActivePanel("help")}
                className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#282c3f] hover:text-[#fc8019] hover:bg-orange-50 transition-all"
              >
                Help
              </button>

              {/* Partner with us */}
              <Link
                to="/partner"
                className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#fc8019] hover:bg-orange-50 transition-all border border-[#fc8019] hover:border-[#fc8019]"
                style={{ marginLeft: 2 }}
              >
                Partner with us
              </Link>

              {/* Sign In / User Avatar */}
              {isLoggedIn ? (
                <div className="relative hidden md:block" ref={userDropdownRef}>
                  <button
                    id="user-menu-btn"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-orange-50 transition-all"
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover border-2 border-[#fc8019]"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#fc8019] flex items-center justify-center text-white font-bold text-sm">
                        {user.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <span className="text-sm font-semibold text-[#282c3f] max-w-[80px] truncate">
                      {user.name?.split(" ")[0]}
                    </span>
                    <ChevronDown size={14} className="text-gray-400" />
                  </button>

                  {/* Dropdown */}
                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 top-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl w-56 overflow-hidden z-50"
                      style={{ animation: "fadeInUp 0.15s ease" }}
                    >
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-bold text-[#282c3f] text-sm">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#282c3f] hover:bg-orange-50 hover:text-[#fc8019] transition-colors"
                      >
                        <User size={15} /> My Profile
                      </Link>
                      <Link
                        to="/cart"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#282c3f] hover:bg-orange-50 hover:text-[#fc8019] transition-colors"
                      >
                        <ShoppingCart size={15} /> My Orders
                      </Link>
                      <div className="border-t border-gray-100 py-1">
                        <button
                          id="logout-btn"
                          onClick={() => {
                            logout();
                            setUserDropdownOpen(false);
                          }}
                          style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "10px 12px",
                            fontSize: "14px",
                            color: "red",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                          }}
                        >
                          <LogOut size={12} /> Log out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  id="signin-btn"
                  onClick={() => setActivePanel("signin")}
                  className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#282c3f] hover:text-[#fc8019] hover:bg-orange-50 transition-all"
                >
                  Sign In
                </button>
              )}

              {/* Cart */}
              <Link
                to="/cart"
                id="cart-icon"
                className="relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-[#282c3f] hover:text-[#fc8019] hover:bg-orange-50 transition-all"
              >
                <ShoppingCart size={20} />
                <span className="hidden sm:block">Cart</span>
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#fc8019] text-white text-[10px] font-black w-[18px] h-[18px] rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>

              {/* Mobile: Location */}
              <button
                onClick={() => setLocationModalOpen(true)}
                className="md:hidden flex items-center gap-1 px-2 py-2 rounded-xl hover:bg-orange-50 transition-colors"
              >
                <MapPin size={18} className="text-[#fc8019]" />
                <span className="text-xs font-bold text-[#282c3f] max-w-[60px] truncate">
                  {selectedCity}
                </span>
                <ChevronDown size={11} className="text-gray-400" />
              </button>

              {/* Mobile: Hamburger */}
              <button
                className="md:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <X size={20} className="text-[#282c3f]" />
                ) : (
                  <Menu size={20} className="text-[#282c3f]" />
                )}
              </button>
            </div>
          </div>

          {/* ── Mobile Menu (Modern Drawer) ── */}
          <>
            {/* Overlay */}
            <div
              className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
                mobileMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
              }`}
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Side Drawer */}
            <div
              className={`fixed top-0 right-0 h-full w-[80%] max-w-sm bg-white z-50 shadow-2xl p-5 flex flex-col transition-transform duration-300 ease-out ${
                mobileMenuOpen ? "translate-x-0" : "translate-x-full"
              }`}
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[#282c3f]">Menu</h2>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  <X size={22} />
                </button>
              </div>

              {/* Search */}
              <form onSubmit={handleSearch} className="relative mb-4">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search food..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#fc8019]"
                />
              </form>

              {/* Menu Items */}
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => {
                    setActivePanel("offers");
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-[#282c3f] hover:bg-orange-50 hover:text-[#fc8019] transition"
                >
                  🎁 Offers
                </button>

                <button
                  onClick={() => {
                    setActivePanel("help");
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-[#282c3f] hover:bg-orange-50 hover:text-[#fc8019] transition"
                >
                  🙋 Help
                </button>

                <Link
                  to="/partner"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-[#282c3f] hover:bg-orange-50 hover:text-[#fc8019] transition"
                >
                  🤝 Partner with us
                </Link>

                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-[#282c3f] hover:bg-orange-50 hover:text-[#fc8019] transition"
                >
                  ⚙️ Admin Panel
                </Link>

                {isLoggedIn && (
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-[#282c3f] hover:bg-orange-50 hover:text-[#fc8019] transition"
                  >
                    👤 My Profile
                  </Link>
                )}
              </div>

              {/* Bottom Auth */}
              <div className="mt-auto pt-4">
                {isLoggedIn ? (
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-3 rounded-xl font-semibold text-red-500 bg-red-50 hover:bg-red-100 transition"
                  >
                    Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setActivePanel("signin");
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-3 rounded-xl font-semibold bg-[#fc8019] text-white hover:opacity-90 transition"
                  >
                    Sign In
                  </button>
                )}
              </div>
            </div>
          </>
        </div>
      </nav>

      {/* ── Location Modal ── */}
      {locationModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-start justify-center pt-16 px-4">
          <div
            ref={modalRef}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            style={{ animation: "fadeInUp 0.2s ease" }}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <h2 className="font-bold text-[#282c3f] text-lg">
                  Select your location
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  We'll show restaurants delivering to you
                </p>
              </div>
              <button
                onClick={() => {
                  setLocationModalOpen(false);
                  setCitySearch("");
                }}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-gray-100">
              <div className="flex items-center gap-3 text-[#fc8019] font-semibold text-sm cursor-pointer hover:bg-orange-50 px-3 py-2.5 rounded-xl transition-colors">
                <div className="w-8 h-8 bg-orange-50 rounded-full flex items-center justify-center flex-shrink-0">
                  <Navigation size={15} className="text-[#fc8019]" />
                </div>
                <span>Use current location</span>
              </div>
            </div>

            <div className="px-5 pt-4 pb-2">
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="city-search"
                  type="text"
                  autoFocus
                  placeholder="Search city..."
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#fc8019] focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="px-3 pb-4 max-h-64 overflow-y-auto">
              {filteredCities.length === 0 ? (
                <p className="text-center text-gray-400 py-8 text-sm">
                  No cities found
                </p>
              ) : (
                filteredCities.map((city) => (
                  <button
                    key={city}
                    id={`city-${city.toLowerCase()}`}
                    onClick={() => handleCitySelect(city)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left mb-1 ${
                      selectedCity === city
                        ? "bg-orange-50 border-2 border-[#fc8019]"
                        : "hover:bg-gray-50 border-2 border-transparent"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-base flex-shrink-0 ${selectedCity === city ? "bg-orange-100" : "bg-gray-100"}`}
                    >
                      {CITY_ICONS[city] || "🏙️"}
                    </div>
                    <div className="flex-1">
                      <p
                        className={`font-semibold text-sm ${selectedCity === city ? "text-[#fc8019]" : "text-[#282c3f]"}`}
                      >
                        {city}
                      </p>
                      <p className="text-xs text-gray-400">India</p>
                    </div>
                    {selectedCity === city && (
                      <div className="w-5 h-5 bg-[#fc8019] rounded-full flex items-center justify-center flex-shrink-0">
                        <Check size={11} className="text-white" />
                      </div>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Panels (rendered outside nav, but above rest of page) ── */}
      {activePanel === "signin" && (
        <SignInModal
          onClose={closePanel}
          onSuccess={(token) => {
            login(token);
            closePanel();
          }}
        />
      )}
      {activePanel === "offers" && <OffersModal onClose={closePanel} />}
      {activePanel === "help" && <HelpModal onClose={closePanel} />}
    </>
  );
};

export default Navbar;
