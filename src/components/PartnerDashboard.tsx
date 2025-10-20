import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

interface Vehicle {
  id: number;
  name: string;
  price: string;
  image: string;
  status: string;
  views: number;
  enquiries: number;
}

interface Auction {
  id: number;
  name: string;
  status: string;
  endDate: string;
  image: string;
  lots: number;
  bids: number;
  statusColor: string;
}

interface Enquiry {
  id: number;
  vehicleName: string;
  customerName: string;
  phone: string;
  message: string;
  date: string;
  status: "new" | "replied" | "done";
}

export default function PartnerDashboard() {
  // State for dashboard data
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{
    name: string;
    initials: string;
    email: string;
    userType: string;
  } | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in and is a partner
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);

      // Check if user is a partner (from partner signup)
      if (parsedUser.userType !== "partner") {
        // If not a partner, redirect to customer dashboard
        navigate("/dashboard");
        return;
      }

      setUser({
        name: parsedUser.name || parsedUser.email?.split("@")[0] || "Partner",
        initials: (parsedUser.name ||
          parsedUser.email?.split("@")[0] ||
          "P")[0].toUpperCase(),
        email: parsedUser.email,
        userType: parsedUser.userType,
      });

      // Simulate loading partner dashboard data
      setTimeout(() => {
        setVehicles([]);
        setAuctions([]);
        setEnquiries([]);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error("Error parsing user data:", error);
      navigate("/login");
    }
  }, [navigate]);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleDeleteVehicle = async (vehicleId: number) => {
    if (!confirm("Delete this vehicle permanently?")) return;

    try {
      setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
    } catch (error) {
      console.error("Failed to delete vehicle:", error);
      alert("Could not delete vehicle. Please try again.");
    }
  };

  const handleDeleteAuction = async (auctionId: number) => {
    if (!confirm("Delete this auction permanently?")) return;

    try {
      setAuctions((prev) => prev.filter((a) => a.id !== auctionId));
    } catch (error) {
      console.error("Failed to delete auction:", error);
      alert("Could not delete auction. Please try again.");
    }
  };

  const handleMarkEnquiryDone = async (enquiryId: number) => {
    try {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === enquiryId ? { ...e, status: "done" } : e))
      );
    } catch (error) {
      console.error("Failed to update enquiry:", error);
      alert("Could not update enquiry. Please try again.");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-yellow-100 shadow-md sticky top-0 z-40">
        <nav className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between py-2 md:py-3">
            {/* Logo */}
            <Link
              to="/partner-dashboard"
              className="flex items-center"
              aria-label="Go to partner dashboard"
            >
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
                    to="/partner-dashboard"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-sm font-medium hover:text-yellow-900 text-gray-800"
                    to="/partner-auctions"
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
                  {user.initials}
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
          <aside className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-yellow-100 shadow-xl z-50 md:hidden transform transition-transform duration-300">
            <div className="flex items-center justify-between px-4 py-3 border-b border-yellow-200">
              <Link
                to="/partner-dashboard"
                aria-label="Go to partner dashboard"
              >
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
                    to="/partner-dashboard"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    className="block rounded px-3 py-2 text-sm font-medium text-gray-800 hover:bg-yellow-200 hover:text-yellow-900"
                    to="/partner-auctions"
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
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Welcome, {user.name} 👋</h1>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
            <span className="ml-3 text-lg text-gray-600">
              Loading your partner dashboard...
            </span>
          </div>
        ) : (
          <>
            {/* Vehicles Section */}
            <div id="vehicles" className="anchor-offset">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Your Vehicles</h2>
                <div className="flex items-center gap-2">
                  <Link
                    to="/post-vehicle"
                    className="px-3 py-2 rounded-lg bg-yellow-500 text-black hover:bg-yellow-600 transition-colors"
                  >
                    + Post Vehicle
                  </Link>
                  <Link
                    to="/create-auction"
                    className="px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                  >
                    + Create Auction
                  </Link>
                  <a
                    href="#auctions"
                    className="px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                  >
                    Your Auctions
                  </a>
                </div>
              </div>

              {vehicles.length === 0 ? (
                <div className="rounded-xl border bg-white p-8 text-center">
                  <p className="text-gray-600">No vehicles yet.</p>
                  <Link
                    to="/post-vehicle"
                    className="inline-block mt-3 px-4 py-2 rounded bg-yellow-500 text-black hover:bg-yellow-600 transition-colors"
                  >
                    Post your first vehicle
                  </Link>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {vehicles.map((vehicle) => (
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
                        <div className="flex justify-between text-sm text-gray-600 mt-2">
                          <span>Views: {vehicle.views}</span>
                          <span>Enquiries: {vehicle.enquiries}</span>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Link
                            to={`/edit-vehicle/${vehicle.id}`}
                            className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded text-center hover:bg-gray-200 transition-colors"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDeleteVehicle(vehicle.id)}
                            className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Auctions Section */}
            <div id="auctions" className="anchor-offset mt-12">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Your Auctions</h2>
                <Link
                  to="/create-auction"
                  className="px-3 py-2 rounded-lg bg-yellow-500 text-black hover:bg-yellow-600 transition-colors"
                >
                  + Create Auction
                </Link>
              </div>

              {auctions.length === 0 ? (
                <div className="rounded-xl border bg-white p-8 text-center">
                  <p className="text-gray-600">No auctions yet.</p>
                  <Link
                    to="/create-auction"
                    className="inline-block mt-3 px-4 py-2 rounded bg-yellow-500 text-black hover:bg-yellow-600 transition-colors"
                  >
                    Create your first auction
                  </Link>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {auctions.map((auction) => (
                    <div
                      key={auction.id}
                      className="bg-white rounded-2xl border shadow-card overflow-hidden"
                    >
                      <div className="relative h-56 w-full overflow-hidden">
                        <img
                          src={auction.image}
                          className="w-full h-full object-cover"
                          alt={auction.name}
                        />
                        <div
                          className={`absolute top-3 left-3 px-3 py-1 text-sm font-semibold rounded-lg ${auction.statusColor}`}
                        >
                          {auction.status}
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg font-bold text-gray-900">
                          {auction.name}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1">
                          Ends: {auction.endDate}
                        </p>
                        <div className="flex items-center justify-between mt-2 text-gray-700">
                          <div>
                            Lots: <strong>{auction.lots}</strong>
                          </div>
                          <div>
                            Bids: <strong>{auction.bids}</strong>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Link
                            to={`/edit-auction/${auction.id}`}
                            className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded text-center hover:bg-gray-200 transition-colors"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDeleteAuction(auction.id)}
                            className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Enquiries Section */}
            <div className="mt-12">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Recent Enquiries</h2>
              </div>

              {enquiries.length === 0 ? (
                <div className="rounded-xl border bg-white p-6 text-gray-600">
                  No enquiries yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {enquiries.map((enquiry) => (
                    <div
                      key={enquiry.id}
                      className="bg-white rounded-xl border p-4 shadow-card"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">
                              {enquiry.vehicleName}
                            </h4>
                            <span
                              className={`badge ${
                                enquiry.status === "new"
                                  ? "badge-amber"
                                  : enquiry.status === "replied"
                                  ? "badge-gray"
                                  : "badge-green"
                              }`}
                            >
                              {enquiry.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            <strong>{enquiry.customerName}</strong> •{" "}
                            {enquiry.phone} • {enquiry.date}
                          </p>
                          <p className="text-gray-700 text-sm">
                            {enquiry.message}
                          </p>
                        </div>
                        {enquiry.status !== "done" && (
                          <button
                            onClick={() => handleMarkEnquiryDone(enquiry.id)}
                            className="ml-4 px-3 py-2 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors text-sm"
                          >
                            Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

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
              <span className="text-gray-400 cursor-not-allowed">
                Buy Assets
              </span>
            </p>
            <p>
              <span className="text-gray-400 cursor-not-allowed">
                Sell Assets
              </span>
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
