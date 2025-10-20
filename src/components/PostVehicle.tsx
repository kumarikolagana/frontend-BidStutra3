import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

interface FormData {
  title: string;
  status: string;
  category_id: string;
  subcategory_id: string;
  brand_id: string;
  brand_text: string;
  model_id: string;
  model_text: string;
  manufactured_date: string;
  registered_date: string;
  vehicle_type: string;
  owners_count: string;
  expected_price: string;
  state_id: string;
  city_id: string;
  pincode_id: string;
  description: string;
}

interface DropdownOption {
  id: string;
  name: string;
}

export default function PostVehicle() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{
    name: string;
    initials: string;
    email: string;
  } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form state
  const [formData, setFormData] = useState<FormData>({
    title: "",
    status: "active",
    category_id: "",
    subcategory_id: "",
    brand_id: "",
    brand_text: "",
    model_id: "",
    model_text: "",
    manufactured_date: "",
    registered_date: "",
    vehicle_type: "new",
    owners_count: "",
    expected_price: "",
    state_id: "",
    city_id: "",
    pincode_id: "",
    description: "",
  });

  // Dropdown options
  const [categories] = useState<DropdownOption[]>([
    { id: "3", name: "Cars" },
    { id: "1", name: "CE" },
    { id: "2", name: "CV" },
    { id: "4", name: "Two Wheelers" },
  ]);

  const [states] = useState<DropdownOption[]>([
    { id: "37", name: "Andhra Pradesh" },
    { id: "68", name: "Delhi (NCT)" },
    { id: "43", name: "Gujarat" },
    { id: "44", name: "Haryana" },
    { id: "50", name: "Maharashtra" },
    { id: "57", name: "Rajasthan" },
    { id: "59", name: "Tamil Nadu" },
    { id: "60", name: "Telangana" },
    { id: "62", name: "Uttar Pradesh" },
  ]);

  const [subcategories, setSubcategories] = useState<DropdownOption[]>([]);
  const [brands, setBrands] = useState<DropdownOption[]>([]);
  const [models, setModels] = useState<DropdownOption[]>([]);
  const [cities, setCities] = useState<DropdownOption[]>([]);
  const [pincodes, setPincodes] = useState<DropdownOption[]>([]);

  // Photo upload state
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-description state
  const [autoEnabled, setAutoEnabled] = useState(true);
  const [lastAuto, setLastAuto] = useState("");

  const MAX_FILES = 6;
  const MIN_FILES = 2;
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  useEffect(() => {
    // Check authentication
    const userData = localStorage.getItem("user");
    if (!userData) {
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

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Handle dependent dropdowns
    if (name === "category_id") {
      setSubcategories([]);
      setBrands([]);
      setModels([]);
      setFormData((prev) => ({
        ...prev,
        subcategory_id: "",
        brand_id: "",
        brand_text: "",
        model_id: "",
        model_text: "",
      }));
    }

    if (name === "subcategory_id") {
      setBrands([]);
      setModels([]);
      setFormData((prev) => ({
        ...prev,
        brand_id: "",
        brand_text: "",
        model_id: "",
        model_text: "",
      }));
    }

    if (name === "brand_id") {
      setModels([]);
      setFormData((prev) => ({ ...prev, model_id: "", model_text: "" }));
    }

    if (name === "state_id") {
      setCities([]);
      setPincodes([]);
      setFormData((prev) => ({ ...prev, city_id: "", pincode_id: "" }));
    }

    if (name === "city_id") {
      setPincodes([]);
      setFormData((prev) => ({ ...prev, pincode_id: "" }));
    }

    // Update auto-description
    setTimeout(updateAutoDescription, 100);
  };

  const updateAutoDescription = () => {
    if (!autoEnabled) return;

    const parts = [];
    const { title, vehicle_type, manufactured_date, expected_price } = formData;

    // Build description parts
    if (title) parts.push(title);

    const conditionBits = [];
    if (vehicle_type === "old") conditionBits.push("Used");
    else if (vehicle_type === "new") conditionBits.push("New");

    if (manufactured_date) {
      const date = new Date(manufactured_date);
      conditionBits.push(
        `Manufactured ${date.toLocaleDateString("en-IN", {
          month: "short",
          year: "numeric",
        })}`
      );
    }

    if (conditionBits.length) parts.push(conditionBits.join(" • "));

    if (expected_price) {
      const price = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(Number(expected_price));
      parts.push(`Asking price: ${price}`);
    }

    let para = parts.join(". ");
    if (para && !para.endsWith(".")) para += ".";

    if (para) {
      const currentDesc = formData.description.trimStart();
      if (!currentDesc) {
        setFormData((prev) => ({ ...prev, description: para }));
        setLastAuto(para);
      } else if (lastAuto && currentDesc.startsWith(lastAuto)) {
        const rest = currentDesc.slice(lastAuto.length).replace(/^\n+/, "");
        setFormData((prev) => ({
          ...prev,
          description: para + (rest ? "\n\n" + rest : ""),
        }));
        setLastAuto(para);
      } else if (currentDesc === lastAuto) {
        setFormData((prev) => ({ ...prev, description: para }));
        setLastAuto(para);
      } else if (!lastAuto) {
        setFormData((prev) => ({
          ...prev,
          description: para + "\n\n" + currentDesc,
        }));
        setLastAuto(para);
      }
    }
  };

  const handleDescriptionChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, description: value }));

    if (lastAuto) {
      const start = value.substring(0, lastAuto.length);
      if (start !== lastAuto) {
        setAutoEnabled(false);
      }
    }
  };

  const handlePhotoUpload = (files: FileList | null) => {
    if (!files) return;

    const validFiles: File[] = [];
    for (const file of files) {
      if (photos.length + validFiles.length >= MAX_FILES) {
        setPhotoError(`Maximum ${MAX_FILES} photos allowed.`);
        break;
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        setPhotoError(`${file.name}: Only JPG/PNG/WebP allowed.`);
        continue;
      }

      if (file.size > MAX_SIZE) {
        setPhotoError(`${file.name}: File size over 5MB.`);
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      setPhotos((prev) => [...prev, ...validFiles]);
      setPhotoError("");
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add("ring-2", "ring-yellow-500");
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove("ring-2", "ring-yellow-500");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove("ring-2", "ring-yellow-500");
    handlePhotoUpload(e.dataTransfer.files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (photos.length < MIN_FILES) {
      setPhotoError(`Please upload at least ${MIN_FILES} photos.`);
      return;
    }

    setLoading(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      alert("Vehicle posted successfully!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Error posting vehicle:", error);
      alert("Error posting vehicle. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    return (bytes / 1024 / 1024).toFixed(1) + "MB";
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
      {/* Header - Same as CustomerDashboard */}
      <header className="bg-yellow-100 shadow-md sticky top-0 z-40">
        <nav className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between py-2 md:py-3">
            <Link
              to="/dashboard"
              className="flex items-center"
              aria-label="Go to dashboard"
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
              <Link to="/dashboard" aria-label="Go to dashboard">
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
      <div className="max-w-5xl mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold mb-6">Post a Vehicle</h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow p-6 space-y-6"
        >
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium">Title *</span>
              <input
                name="title"
                type="text"
                required
                value={formData.title}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                placeholder="e.g., 2019 JCB 3DX Backhoe"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Status</span>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="sold">Sold</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium">Category *</span>
              <select
                name="category_id"
                required
                value={formData.category_id}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              >
                <option value="">Select</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium">Subcategory *</span>
              <select
                name="subcategory_id"
                required
                value={formData.subcategory_id}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                disabled={!formData.category_id}
              >
                <option value="">Select</option>
                {subcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium">Brand *</span>
              <select
                name="brand_id"
                value={formData.brand_id}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                required={!formData.brand_text}
                disabled={!formData.subcategory_id}
              >
                <option value="">Select</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
              <input
                name="brand_text"
                type="text"
                value={formData.brand_text}
                onChange={handleInputChange}
                className="mt-2 w-full rounded border border-gray-300 px-3 py-2"
                placeholder="Type brand name"
                required={!formData.brand_id}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Model *</span>
              <select
                name="model_id"
                value={formData.model_id}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                required={!formData.model_text}
                disabled={!formData.brand_id && !formData.brand_text}
              >
                <option value="">Select</option>
                {models.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
              <input
                name="model_text"
                type="text"
                value={formData.model_text}
                onChange={handleInputChange}
                className="mt-2 w-full rounded border border-gray-300 px-3 py-2"
                placeholder="Type model name"
                required={!formData.model_id}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Manufactured Date *</span>
              <input
                name="manufactured_date"
                type="date"
                required
                value={formData.manufactured_date}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Registration Date</span>
              <input
                name="registered_date"
                type="date"
                value={formData.registered_date}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                required={formData.vehicle_type === "old"}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Vehicle Type *</span>
              <select
                name="vehicle_type"
                value={formData.vehicle_type}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              >
                <option value="new">New</option>
                <option value="old">Old</option>
              </select>
            </label>

            {formData.vehicle_type === "old" && (
              <label className="block">
                <span className="text-sm font-medium">Owners Count *</span>
                <input
                  name="owners_count"
                  type="number"
                  min="1"
                  required
                  value={formData.owners_count}
                  onChange={handleInputChange}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  placeholder="e.g., 1"
                />
              </label>
            )}

            <label className="block">
              <span className="text-sm font-medium">Expected Price (₹) *</span>
              <input
                name="expected_price"
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.expected_price}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                placeholder="e.g., 1250000"
              />
            </label>
          </div>

          {/* Location */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-sm font-medium">State *</span>
              <select
                name="state_id"
                required
                value={formData.state_id}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              >
                <option value="">Select</option>
                {states.map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium">City *</span>
              <select
                name="city_id"
                required
                value={formData.city_id}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                disabled={!formData.state_id}
              >
                <option value="">Select</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium">Pincode</span>
              <select
                name="pincode_id"
                value={formData.pincode_id}
                onChange={handleInputChange}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                disabled={!formData.city_id}
              >
                <option value="">Select</option>
                {pincodes.map((pincode) => (
                  <option key={pincode.id} value={pincode.id}>
                    {pincode.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Description */}
          <label className="block">
            <span className="text-sm font-medium">Description</span>
            <textarea
              name="description"
              rows={5}
              value={formData.description}
              onChange={handleDescriptionChange}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              placeholder="First paragraph auto-fills with details. Add any extra info in a new paragraph below."
            />
            <p className="text-xs text-gray-500 mt-1">
              Tip: The first paragraph auto-updates until you edit it. Your
              extra paragraphs are always preserved.
            </p>
          </label>

          {/* Photo Upload */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Upload Photos{" "}
                <span className="text-xs text-gray-500">(min 2, max 6)</span>
              </span>
              <span className="text-xs text-gray-500">
                {photos.length}/{MAX_FILES}
              </span>
            </div>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 hover:bg-gray-100 cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-10 w-10 opacity-60"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M3 15a4 4 0 014-4h1m6 0h1a4 4 0 110 8H7a4 4 0 110-8h.01M12 12V3m0 0l-3 3m3-3l3 3"
                />
              </svg>
              <p className="mt-2 font-medium">Upload a File</p>
              <p className="text-sm text-gray-500">Drag and drop files here</p>
              <button
                type="button"
                className="mt-3 px-3 py-1 rounded bg-yellow-500 text-black hover:bg-yellow-600"
              >
                Browse
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handlePhotoUpload(e.target.files)}
                className="hidden"
              />
            </div>

            {photoError && <p className="text-sm text-red-600">{photoError}</p>}

            {/* Photo List */}
            {photos.length > 0 && (
              <ul className="space-y-2">
                {photos.map((file, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-2"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={URL.createObjectURL(file)}
                        alt="Preview"
                        className="h-10 w-10 object-cover rounded"
                        onLoad={(e) => URL.revokeObjectURL(e.currentTarget.src)}
                      />
                      <div className="text-sm">
                        <div>
                          {file.name.length > 24
                            ? file.name.slice(0, 20) + "…" + file.name.slice(-4)
                            : file.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatFileSize(file.size)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="p-2 rounded hover:bg-red-50 text-red-600"
                    >
                      🗑
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-lg bg-yellow-500 text-black hover:bg-yellow-600 focus:ring-2 focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Posting Vehicle..." : "Post Vehicle"}
            </button>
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
