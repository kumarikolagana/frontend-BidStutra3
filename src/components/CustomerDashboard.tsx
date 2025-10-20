import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

interface Vehicle {
  id: number;
  name: string;
  price: string;
  image: string;
  status: string;
}

interface Auction {
  id: number;
  name: string;
  status: string;
  endDate: string;
  image: string;
}

export default function CustomerDashboard() {
  // State for dashboard data
  const [postedVehicles, setPostedVehicles] = useState<Vehicle[]>([]);
  const [savedVehicles, setSavedVehicles] = useState<Vehicle[]>([]);
  const [auctionWatchlist, setAuctionWatchlist] = useState<Auction[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{
    name: string;
    initials: string;
    email: string;
  } | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user");
    if (!userData) {
      // Redirect to login if not authenticated
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser({
        name: parsedUser.name || parsedUser.email?.split("@")[0] || "User",
        initials: (parsedUser.name ||
          parsedUser.email?.split("@")[0] ||
          "U")[0].toUpperCase(),
        email: parsedUser.email,
      });

      // Simulate loading dashboard data
      // In real app, fetch user's vehicles, saved items, and watchlist from API
      setTimeout(() => {
        setPostedVehicles([]);
        setSavedVehicles([]);
        setAuctionWatchlist([]);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error("Error parsing user data:", error);
      navigate("/login");
    }
  }, [navigate]);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleLogout = () => {
    // Clear user session
    localStorage.removeItem("user");
    // Redirect to home page
    navigate("/");
  };

  const handleRemoveFromWishlist = async (vehicleId: number) => {
    try {
      // API call to remove from wishlist
      setSavedVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
    } catch (error) {
      console.error("Failed to remove from wishlist:", error);
      alert("Could not remove from wishlist. Please try again.");
    }
  };

  const handleDeleteVehicle = async (vehicleId: number) => {
    if (!confirm("Delete this vehicle permanently?")) return;

    try {
      // API call to delete vehicle
      setPostedVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
    } catch (error) {
      console.error("Failed to delete vehicle:", error);
      alert("Could not delete vehicle. Please try again.");
    }
  };

  const handleRemoveFromAuctionWatchlist = async (auctionId: number) => {
    try {
      // API call to remove from auction watchlist
      setAuctionWatchlist((prev) => prev.filter((a) => a.id !== auctionId));
    } catch (error) {
      console.error("Failed to remove from auction watchlist:", error);
      alert("Could not remove from watchlist. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-yellow-100 shadow-md sticky top-0 z-40">
        <nav className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between py-2 md:py-3">
            {/* Logo */}
            <Link to="/" className="flex items-center" aria-label="Go to home">
              <div className="block h-16 w-32 bg-yellow-500 rounded flex items-center justify-center">
                <span className="font-bold text-xl text-black">BID SUTRA</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <ul className="flex items-center gap-6">
                <li>
                  <Link
                    className="text-sm font-medium hover:text-yellow-900 text-yellow-900 underline underline-offset-4"
                    to="/dashboard"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-sm font-medium hover:text-yellow-900 text-gray-800"
                    to="/store"
                  >
                    Store
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-sm font-medium hover:text-yellow-900 text-gray-800"
                    to="/auctions"
                  >
                    Auctions
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-sm font-medium hover:text-yellow-900 text-gray-800"
                    to="/finance"
                  >
                    Finance
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-sm font-medium hover:text-yellow-900 text-gray-800"
                    to="/insurance"
                  >
                    Insurance
                  </Link>
                </li>
              </ul>

              {/* Right-side actions */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-gray-800 hover:text-yellow-900"
                >
                  Logout
                </button>
                <span className="h-8 w-8 rounded-full bg-yellow-500 text-black flex items-center justify-center text-sm font-semibold">
                  {user?.initials}
                </span>
              </div>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={toggleMobileMenu}
              className="md:hidden p-2 rounded hover:bg-yellow-200"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-gray-900"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/30 z-40"
            onClick={toggleMobileMenu}
          ></div>
          <aside className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-yellow-100 shadow-xl z-50 md:hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-yellow-200">
              <Link to="/" aria-label="Go to home">
                <div className="block h-16 w-32 bg-yellow-500 rounded flex items-center justify-center">
                  <span className="font-bold text-xl text-black">
                    BID SUTRA
                  </span>
                </div>
              </Link>
              <button
                onClick={toggleMobileMenu}
                className="p-2 rounded hover:bg-yellow-200"
                aria-label="Close menu"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-gray-900"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M6.28 5.22a.75.75 0 011.06 0L10 7.94l2.66-2.72a.75.75 0 111.08 1.04L11.06 9l2.68 2.74a.75.75 0 11-1.08 1.04L10 10.06l-2.66 2.72a.75.75 0 11-1.06-1.06L8.94 9 6.28 6.28a.75.75 0 010-1.06z" />
                </svg>
              </button>
            </div>
            <nav className="px-3 py-2">
              <ul className="space-y-1">
                <li>
                  <Link
                    className="block rounded px-3 py-2 text-sm font-medium text-yellow-900 hover:bg-yellow-200 underline underline-offset-4"
                    to="/dashboard"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    className="block rounded px-3 py-2 text-sm font-medium text-gray-800 hover:bg-yellow-200 hover:text-yellow-900"
                    to="/store"
                  >
                    Store
                  </Link>
                </li>
                <li>
                  <Link
                    className="block rounded px-3 py-2 text-sm font-medium text-gray-800 hover:bg-yellow-200 hover:text-yellow-900"
                    to="/auctions"
                  >
                    Auctions
                  </Link>
                </li>
                <li>
                  <Link
                    className="block rounded px-3 py-2 text-sm font-medium text-gray-800 hover:bg-yellow-200 hover:text-yellow-900"
                    to="/finance"
                  >
                    Finance
                  </Link>
                </li>
                <li>
                  <Link
                    className="block rounded px-3 py-2 text-sm font-medium text-gray-800 hover:bg-yellow-200 hover:text-yellow-900"
                    to="/insurance"
                  >
                    Insurance
                  </Link>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className="block rounded px-3 py-2 text-sm font-medium text-gray-800 hover:bg-yellow-200 hover:text-yellow-900 w-full text-left"
                  >
                    Logout
                  </button>
                </li>
              </ul>
            </nav>
          </aside>
        </>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">Welcome, {user?.name} 👋</h1>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
            <span className="ml-3 text-lg text-gray-600">
              Loading your dashboard...
            </span>
          </div>
        ) : (
          <>
            {/* Post Vehicles Section */}
            <section className="mb-10">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Post your Vehicles</h2>
                <div className="flex items-center gap-2">
                  <Link
                    to="/post-vehicle"
                    className="px-3 py-2 rounded-lg bg-yellow-500 text-black hover:bg-yellow-600 transition-colors"
                  >
                    + Post Vehicle
                  </Link>
                </div>
              </div>

              {/* Your Posted Vehicles */}
              <h3 className="text-xl font-semibold mb-4">
                Your Posted Vehicles
              </h3>
              {postedVehicles.length === 0 ? (
                <p className="text-gray-500 mb-10">
                  You haven't posted any vehicles yet.
                </p>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                  {postedVehicles.map((vehicle) => (
                    <div
                      key={vehicle.id}
                      className="js-vehicle-card bg-white rounded-2xl shadow-card overflow-hidden border"
                    >
                      <img
                        src={vehicle.image}
                        alt={vehicle.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-4">
                        <h4 className="font-semibold text-lg">
                          {vehicle.name}
                        </h4>
                        <p className="text-yellow-600 font-bold">
                          {vehicle.price}
                        </p>
                        <div className="flex gap-2 mt-3">
                          <Link
                            to={`/edit-vehicle/${vehicle.id}`}
                            className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded text-center hover:bg-gray-200 transition-colors"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDeleteVehicle(vehicle.id)}
                            className="js-delete-vehicle flex-1 px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                            data-id={vehicle.id}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Saved Vehicles */}
              <h3 className="text-xl font-semibold mb-4">
                Your Saved Vehicles
              </h3>
              {savedVehicles.length === 0 ? (
                <p className="text-gray-500">
                  No vehicles in your wishlist yet.
                </p>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedVehicles.map((vehicle) => (
                    <div
                      key={vehicle.id}
                      className="bg-white rounded-2xl shadow-card overflow-hidden border"
                    >
                      <img
                        src={vehicle.image}
                        alt={vehicle.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-4">
                        <h4 className="font-semibold text-lg">
                          {vehicle.name}
                        </h4>
                        <p className="text-yellow-600 font-bold">
                          {vehicle.price}
                        </p>
                        <div className="flex gap-2 mt-3">
                          <Link
                            to={`/vehicle/${vehicle.id}`}
                            className="flex-1 px-3 py-2 bg-yellow-500 text-black rounded text-center hover:bg-yellow-600 transition-colors"
                          >
                            View Details
                          </Link>
                          <button
                            onClick={() => handleRemoveFromWishlist(vehicle.id)}
                            className="js-remove-wish px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                            data-id={vehicle.id}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Auction Watchlist */}
            <section>
              <h2 className="text-xl font-semibold mb-4">
                Your Auction Watchlist
              </h2>
              {auctionWatchlist.length === 0 ? (
                <p className="text-gray-500">
                  No auctions in your watchlist yet.
                </p>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {auctionWatchlist.map((auction) => (
                    <div
                      key={auction.id}
                      className="bg-white rounded-2xl shadow-card overflow-hidden border"
                    >
                      <img
                        src={auction.image}
                        alt={auction.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-4">
                        <h4 className="font-semibold text-lg">
                          {auction.name}
                        </h4>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="badge badge-green">
                            {auction.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm">
                          Ends: {auction.endDate}
                        </p>
                        <div className="flex gap-2 mt-3">
                          <Link
                            to={`/auction/${auction.id}`}
                            className="flex-1 px-3 py-2 bg-yellow-500 text-black rounded text-center hover:bg-yellow-600 transition-colors"
                          >
                            View Auction
                          </Link>
                          <button
                            onClick={() =>
                              handleRemoveFromAuctionWatchlist(auction.id)
                            }
                            className="px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-10 px-4 md:px-20">
        <div className="grid md:grid-cols-4 gap-6">
          <div>
            <h4 className="font-bold mb-2">Legal</h4>
            <p>
              <Link to="/privacy-policy" className="hover:underline">
                Privacy Policy
              </Link>
            </p>
            <p>
              <Link to="/terms-conditions" className="hover:underline">
                Terms & Conditions
              </Link>
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-2">Company</h4>
            <p>
              <Link to="/store" className="hover:underline">
                Buy Assets
              </Link>
            </p>
            <p>
              <Link to="/post-vehicle" className="hover:underline">
                Sell Assets
              </Link>
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-2">Popular Items</h4>
            <p>
              <Link to="/auctions" className="hover:underline">
                Auctions
              </Link>
            </p>
            <p>
              <Link to="/how-to-register" className="hover:underline">
                How to Register
              </Link>
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-2">Follow Us</h4>
            <div className="flex gap-4">
              <a
                href="https://www.facebook.com/"
                aria-label="Facebook"
                target="_blank"
                rel="noopener"
                className="hover:text-yellow-400"
              >
                📘
              </a>
              <a
                href="https://www.instagram.com/"
                aria-label="Instagram"
                target="_blank"
                rel="noopener"
                className="hover:text-yellow-400"
              >
                📷
              </a>
              <a
                href="https://www.linkedin.com/"
                aria-label="LinkedIn"
                target="_blank"
                rel="noopener"
                className="hover:text-yellow-400"
              >
                💼
              </a>
              <a
                href="https://www.youtube.com/"
                aria-label="YouTube"
                target="_blank"
                rel="noopener"
                className="hover:text-yellow-400"
              >
                📺
              </a>
            </div>
          </div>
        </div>
        <div className="text-center mt-6 text-sm">
          &copy; 2025 Bid Sutra. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
