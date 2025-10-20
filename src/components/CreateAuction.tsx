import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

interface AuctionFormData {
  title: string;
  minIncrement: string;
  startDateTime: string;
  endDateTime: string;
  antiSnipeSeconds: string;
  description: string;
  selectedVehicles: string[];
}

interface Vehicle {
  id: string;
  name: string;
  price: string;
  image: string;
  status: string;
}

export default function CreateAuction() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{
    name: string;
    initials: string;
    email: string;
    userType: string;
  } | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  // Form state
  const [formData, setFormData] = useState<AuctionFormData>({
    title: "",
    minIncrement: "0.00",
    startDateTime: "",
    endDateTime: "",
    antiSnipeSeconds: "120",
    description: "",
    selectedVehicles: [],
  });

  useEffect(() => {
    // Check if user is logged in and is a partner
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);

      // Check if user is a partner
      if (parsedUser.userType !== "partner") {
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

      // Load user's vehicles for lot selection
      // In real app, this would be an API call
      setVehicles([]); // Demo: no vehicles yet
    } catch (error) {
      console.error("Error parsing user data:", error);
      navigate("/login");
    }
  }, [navigate]);

  // Set default start time to current time + 1 hour
  useEffect(() => {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    // Format for datetime-local input
    const formatDateTime = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    setFormData((prev) => ({
      ...prev,
      startDateTime: formatDateTime(oneHourLater),
      endDateTime: formatDateTime(twoHoursLater),
    }));
  }, []);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleVehicleSelection = (vehicleId: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      selectedVehicles: checked
        ? [...prev.selectedVehicles, vehicleId]
        : prev.selectedVehicles.filter((id) => id !== vehicleId),
    }));
  };

  const validateForm = (): string | null => {
    if (!formData.title.trim()) {
      return "Please enter an auction title";
    }

    if (!formData.startDateTime) {
      return "Please select a start date and time";
    }

    if (!formData.endDateTime) {
      return "Please select an end date and time";
    }

    const startDate = new Date(formData.startDateTime);
    const endDate = new Date(formData.endDateTime);
    const now = new Date();

    if (startDate <= now) {
      return "Start date must be in the future";
    }

    if (endDate <= startDate) {
      return "End date must be after start date";
    }

    const minDuration = 30 * 60 * 1000; // 30 minutes
    if (endDate.getTime() - startDate.getTime() < minDuration) {
      return "Auction must run for at least 30 minutes";
    }

    const minIncrement = parseFloat(formData.minIncrement);
    if (isNaN(minIncrement) || minIncrement < 0) {
      return "Please enter a valid minimum bid increment";
    }

    const antiSnipe = parseInt(formData.antiSnipeSeconds);
    if (isNaN(antiSnipe) || antiSnipe < 0 || antiSnipe > 3600) {
      return "Anti-sniping seconds must be between 0 and 3600";
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      alert(validationError);
      return;
    }

    setLoading(true);

    try {
      // Simulate API call to create auction
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log("Auction created:", formData);
      alert("Auction created successfully!");
      navigate("/partner-dashboard");
    } catch (error) {
      console.error("Error creating auction:", error);
      alert("Error creating auction. Please try again.");
    } finally {
      setLoading(false);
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
                    className="text-sm font-medium hover:text-yellow-900 text-gray-800"
                    to="/partner-dashboard"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-sm font-medium hover:text-yellow-900 text-yellow-900 underline underline-offset-4"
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
                    className="block rounded px-3 py-2 text-sm font-medium text-gray-800 hover:bg-yellow-200 hover:text-yellow-900"
                    to="/partner-dashboard"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    className="block rounded px-3 py-2 text-sm font-medium text-yellow-900 hover:bg-yellow-200 underline underline-offset-4"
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
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Create Auction</h1>
          <div className="flex items-center gap-2">
            <Link
              to="/partner-dashboard#auctions"
              className="px-3 py-2 rounded-lg bg-yellow-500 text-black hover:bg-yellow-600 transition-colors"
            >
              Your Auctions
            </Link>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border bg-white p-6 shadow-card space-y-6"
          autoComplete="off"
        >
          {/* Basic Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Title</label>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                maxLength={150}
                required
                placeholder="e.g., Premium Vehicle Auction - January 2025"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Min Bid Increment (₹)
              </label>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                type="number"
                name="minIncrement"
                value={formData.minIncrement}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Start (Your local time)
              </label>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                type="datetime-local"
                name="startDateTime"
                value={formData.startDateTime}
                onChange={handleInputChange}
                required
              />
              <div className="hint text-xs text-gray-500 mt-1">
                Saved as UTC in the database.
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                End (Your local time)
              </label>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                type="datetime-local"
                name="endDateTime"
                value={formData.endDateTime}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Anti-sniping seconds
              </label>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                type="number"
                name="antiSnipeSeconds"
                value={formData.antiSnipeSeconds}
                onChange={handleInputChange}
                min="0"
                max="3600"
                placeholder="120"
              />
              <div className="hint text-xs text-gray-500 mt-1">
                If a bid arrives within N seconds of end, the auction extends by
                N seconds.
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Description (optional)
            </label>
            <textarea
              className="w-full rounded-lg border border-gray-300 min-h-[100px] px-3 py-2"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Auction details, special terms, pickup, shipping, etc."
            />
          </div>

          {/* Lots Selection */}
          <div className="rounded-xl border bg-white p-4">
            <h2 className="text-lg font-semibold mb-2">
              Add Lots (select your vehicles)
            </h2>
            {vehicles.length === 0 ? (
              <p className="text-gray-600">
                You don't have any active vehicles yet.{" "}
                <Link
                  to="/post-vehicle"
                  className="text-blue-600 hover:underline"
                >
                  Add vehicles
                </Link>{" "}
                and then attach them as lots.
              </p>
            ) : (
              <div className="space-y-3">
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className="flex items-center gap-3 p-3 border rounded-lg"
                  >
                    <input
                      type="checkbox"
                      id={`vehicle-${vehicle.id}`}
                      checked={formData.selectedVehicles.includes(vehicle.id)}
                      onChange={(e) =>
                        handleVehicleSelection(vehicle.id, e.target.checked)
                      }
                      className="w-4 h-4 text-yellow-600"
                    />
                    <img
                      src={vehicle.image}
                      alt={vehicle.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium">{vehicle.name}</h4>
                      <p className="text-sm text-gray-600">{vehicle.price}</p>
                    </div>
                    <span
                      className={`badge badge-${
                        vehicle.status === "active" ? "green" : "gray"
                      }`}
                    >
                      {vehicle.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center gap-3">
            <button
              className="px-4 py-2 rounded-lg bg-yellow-500 text-black hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              type="submit"
              disabled={loading}
            >
              {loading ? "Publishing..." : "Publish Auction"}
            </button>
            <Link
              className="px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
              to="/partner-dashboard"
            >
              Cancel
            </Link>
          </div>
        </form>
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
