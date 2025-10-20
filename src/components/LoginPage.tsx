import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate login API call
    try {
      // In a real app, this would be an API call to authenticate
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // For demo purposes, any email/password combination works
      if (formData.email && formData.password) {
        // Check if user exists in localStorage (for demo purposes)
        const existingUser = localStorage.getItem("user");
        let userData;

        if (existingUser) {
          // Use existing user data if available
          userData = JSON.parse(existingUser);
        } else {
          // Create new user data (default to customer)
          userData = {
            email: formData.email,
            name: formData.email.split("@")[0],
            userType: "customer",
          };
        }

        // Store user session (in a real app, use proper auth state management)
        localStorage.setItem("user", JSON.stringify(userData));

        // Redirect based on user type
        if (userData.userType === "partner") {
          navigate("/partner-dashboard");
        } else {
          navigate("/dashboard");
        }
      } else {
        alert("Please enter both email and password");
      }
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col lg:flex-row font-sans">
      {/* Left Section */}
      <div className="lg:w-1/2 w-full bg-gradient-to-b from-[#be123c] to-[#FFD32C] text-white flex flex-col justify-center">
        <div className="p-8 lg:p-12">
          <h1 className="text-3xl lg:text-4xl font-bold mb-4">
            Welcome Back to BidSutra
          </h1>
          <p className="mb-6 lg:mb-8 text-base lg:text-lg">
            Sign in to access your vehicle marketplace dashboard
          </p>
          <ul className="space-y-4 text-sm lg:text-base">
            <li className="flex items-center space-x-3">
              <span className="bg-white/20 rounded-full p-1">✅</span>
              <span>Access your posted vehicles and saved items</span>
            </li>
            <li className="flex items-center space-x-3">
              <span className="bg-white/20 rounded-full p-1">✅</span>
              <span>Manage your auction watchlist</span>
            </li>
            <li className="flex items-center space-x-3">
              <span className="bg-white/20 rounded-full p-1">✅</span>
              <span>Post new vehicles for sale</span>
            </li>
          </ul>
        </div>
        <div className="mt-6 lg:mt-auto flex justify-center">
          <div className="w-full lg:w-full bg-white/10 rounded-lg mx-8 p-8 flex items-center justify-center">
            <div className="text-6xl">🚗</div>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="lg:w-1/2 w-full flex items-center justify-center p-6 lg:p-0">
        <div className="w-full max-w-md">
          <h2 className="text-2xl lg:text-3xl font-bold mb-2">Sign In</h2>
          <p className="mb-6 text-gray-500 text-sm lg:text-base">
            Welcome back! Please sign in to your account
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              name="email"
              placeholder="Enter your Email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Enter your Password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-b from-[#FFD32C] to-[#be123c] text-white py-3 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <p className="text-gray-600 text-sm">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-blue-600 hover:underline font-medium"
              >
                Sign Up as Customer
              </Link>
            </p>
            <p className="text-gray-600 text-sm">
              Want to sell vehicles?{" "}
              <Link
                to="/partner-signup"
                className="text-blue-600 hover:underline font-medium"
              >
                Partner Signup
              </Link>
            </p>
            <p>
              <Link to="/" className="text-blue-600 hover:underline text-sm">
                ← Back to Home
              </Link>
            </p>
          </div>

          {/* Demo Login Info */}
          <div className="mt-6 p-4 bg-gray-100 rounded-lg">
            <p className="text-xs text-gray-600 text-center">
              <strong>Demo:</strong> Use any email and password to login
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
