import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./components/HomePage";
import SignupPage from "./components/SignupPage";
import PartnerSignupPage from "./components/PartnerSignupPage";
import LoginPage from "./components/LoginPage";
import CustomerDashboard from "./components/CustomerDashboard";
import PartnerDashboard from "./components/PartnerDashboard";
import PostVehicle from "./components/PostVehicle";
import CreateAuction from "./components/CreateAuction";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/partner-signup" element={<PartnerSignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<CustomerDashboard />} />
        <Route path="/partner-dashboard" element={<PartnerDashboard />} />
        <Route path="/post-vehicle" element={<PostVehicle />} />
        <Route path="/create-auction" element={<CreateAuction />} />
      </Routes>
    </Router>
  );
}

export default App;
