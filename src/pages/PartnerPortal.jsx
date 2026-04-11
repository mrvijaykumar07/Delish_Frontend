import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import {
  CheckCircle,
  Clock,
  AlertCircle,
  LayoutDashboard,
  Settings,
  User,
  LogOut,
  ChevronRight,
  BarChart,
  ShieldCheck,
  Image as ImageIcon,
  Trash2,
  Edit,
} from "lucide-react";
import "./PartnerPortal.css";

const BASE = import.meta.env.VITE_API_URL;
const API = `${BASE}/api/partner`;
const CLOUDINARY_CLOUD = "dviaxpuu6";
const CLOUDINARY_UPLOAD_PRESET = "delish_partner"; // unsigned preset (create in Cloudinary dashboard)

const CUISINES_LIST = [
  "North Indian",
  "South Indian",
  "Chinese",
  "Italian",
  "Mexican",
  "Biryani",
  "Pizza",
  "Burgers",
  "Fast Food",
  "Desserts",
  "Beverages",
  "Healthy",
  "Seafood",
  "Mughlai",
  "Continental",
  "Cafe",
];

const CITIES = [
  "Mumbai",
  "Delhi",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Surat",
];

const STEPS = [
  { id: 1, label: "Restaurant Info", icon: "🍽️" },
  { id: 2, label: "Owner Details", icon: "👤" },
  { id: 3, label: "Compliance", icon: "📋" },
  { id: 4, label: "Bank Details", icon: "🏦" },
];

function StatusBadge({ status }) {
  const map = {
    pending: { label: "Pending Review", color: "#f59e0b", bg: "#fef3c7" },
    under_review: { label: "Under Review", color: "#3b82f6", bg: "#dbeafe" },
    approved: { label: "Approved", color: "#10b981", bg: "#d1fae5" },
    rejected: { label: "Rejected", color: "#ef4444", bg: "#fee2e2" },
    live: { label: "🟢 Live on Delish!", color: "#22c55e", bg: "#dcfce7" },
  };
  const s = map[status] || map.pending;
  return (
    <span className="status-badge" style={{ color: s.color, background: s.bg }}>
      {s.label}
    </span>
  );
}

// ── Cloudinary direct upload (unsigned) ────────────────────────────────────────
async function uploadToCloudinary(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", "delish-partner");

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`,
    );
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress)
        onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      const res = JSON.parse(xhr.responseText);
      console.log("Cloudinary response:", res);
      if (res.secure_url) resolve(res.secure_url);
      else reject(new Error(res.error?.message || "Upload failed"));
    };
    xhr.onerror = (err) => {
      console.error("Cloudinary upload network error:", err);
      reject(new Error("Network error during upload"));
    };
    xhr.send(formData);
  });
}

// ── Restaurant Update Modal ───────────────────────────────────────────────────
function RestaurantModal({ partner, onClose, onSaved }) {
  const [form, setForm] = useState({
    restaurantName: partner.restaurantName || "",
    city: partner.city || "",
    address: partner.address || "",
    cuisines: partner.cuisines || [],
    deliveryTime: partner.deliveryTime || "30–40 mins",
    restaurantImage: partner.restaurantImage || "",
  });
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(partner.restaurantImage || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef();

  const ud = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const toggleCuisine = (c) =>
    setForm((p) => ({
      ...p,
      cuisines: p.cuisines.includes(c)
        ? p.cuisines.filter((x) => x !== c)
        : [...p.cuisines, c],
    }));

  const handleSave = async () => {
    setSaving(true);
    setErr("");
    try {
      let imageUrl = form.restaurantImage;
      if (imgFile) {
        setUploading(true);
        imageUrl = await uploadToCloudinary(imgFile);
        setUploading(false);
      }
      const res = await fetch(`${API}/${partner._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, restaurantImage: imageUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");
      onSaved();
    } catch (e) {
      setErr(e.message);
      setUploading(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="pdb-modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="pdb-modal" style={{ maxWidth: 700 }}>
        <div className="pdb-modal-header">
          <span>Update Restaurant Profile</span>
          <button className="pdb-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="pdb-modal-body">
          <div
            className="pdb-img-upload big"
            onClick={() => fileRef.current.click()}
            style={{ height: 180 }}
          >
            {imgPreview ? (
              <img src={imgPreview} alt="preview" className="pdb-img-preview" />
            ) : (
              <div className="pdb-img-placeholder">
                <span>📷</span>
                <span>Upload Cover Image</span>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files[0];
                if (f) {
                  setImgFile(f);
                  setImgPreview(URL.createObjectURL(f));
                }
              }}
            />
          </div>
          <div className="pp-field-row2" style={{ marginTop: 16 }}>
            <div className="pp-field">
              <label>Restaurant Name</label>
              <input
                value={form.restaurantName}
                onChange={(e) => ud("restaurantName", e.target.value)}
              />
            </div>
            <div className="pp-field">
              <label>City</label>
              <select
                value={form.city}
                onChange={(e) => ud("city", e.target.value)}
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="pp-field">
            <label>Cuisines</label>
            <div className="pp-cuisine-chips">
              {CUISINES_LIST.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`pp-chip ${form.cuisines.includes(c) ? "active" : ""}`}
                  onClick={() => toggleCuisine(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          {err && <div className="pp-error">{err}</div>}
        </div>
        <div className="pdb-modal-footer">
          <button className="pp-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="pp-btn-primary"
            onClick={handleSave}
            disabled={saving || uploading}
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Add/Edit Item Modal ────────────────────────────────────────────────────────
function ItemModal({ restaurantId, categories, editItem, onClose, onSaved }) {
  const [idata, setIdata] = useState({
    name: editItem?.name || "",
    price: editItem?.price ?? "",
    description: editItem?.description || "",
    isVeg: editItem?.isVeg ?? true,
    category: editItem?._cat || categories[0]?.title || "Our Menu",
    image: editItem?.image || "",
  });
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(editItem?.image || "");
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef();

  const ud = (k, v) => setIdata((p) => ({ ...p, [k]: v }));

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setImgFile(f);
    setImgPreview(URL.createObjectURL(f));
  };

  const handleSave = async () => {
    if (!idata.name || idata.price === "")
      return setErr("Name and price are required.");
    setSaving(true);
    setErr("");
    try {
      let imageUrl = idata.image;
      if (imgFile) {
        setUploading(true);
        try {
          imageUrl = await uploadToCloudinary(imgFile, setUploadPct);
        } catch (e) {
          setErr("Image upload failed: " + e.message);
          setSaving(false);
          setUploading(false);
          return;
        }
        setUploading(false);
      }
      const payload = { ...idata, image: imageUrl, price: Number(idata.price) };
      const url = editItem
        ? `${API}/menu/${restaurantId}/item/${editItem.id}`
        : `${API}/menu/${restaurantId}/item`;
      const method = editItem ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onSaved();
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="pdb-modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="pdb-modal">
        <div className="pdb-modal-header">
          <span>{editItem ? "Edit Item" : "Add New Item"}</span>
          <button className="pdb-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="pdb-modal-body">
          <div
            className="pdb-img-upload"
            onClick={() => fileRef.current.click()}
          >
            {imgPreview ? (
              <img src={imgPreview} alt="preview" className="pdb-img-preview" />
            ) : (
              <div className="pdb-img-placeholder">
                <span>📷</span>
                <span>Click to upload photo</span>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleFile}
            />
          </div>
          {uploading && (
            <div className="pdb-progress-wrap">
              <div
                className="pdb-progress-bar"
                style={{ width: `${uploadPct}%` }}
              />
              <span>{uploadPct}%</span>
            </div>
          )}
          <div className="pp-field-row2" style={{ marginTop: 16 }}>
            <div className="pp-field">
              <label>Item Name *</label>
              <input
                value={idata.name}
                onChange={(e) => ud("name", e.target.value)}
                placeholder="e.g. Paneer Tikka"
              />
            </div>
            <div className="pp-field">
              <label>Price (₹) *</label>
              <input
                type="number"
                value={idata.price}
                onChange={(e) => ud("price", e.target.value)}
                placeholder="149"
                min="0"
              />
            </div>
          </div>
          <div className="pp-field-row2">
            <div className="pp-field">
              <label>Category</label>
              <select
                value={idata.category}
                onChange={(e) => ud("category", e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.title} value={c.title}>
                    {c.title}
                  </option>
                ))}
                <option value="__new">+ New Category</option>
              </select>
            </div>
            <div className="pp-field">
              <label>Type</label>
              <div className="pdb-veg-toggle">
                <button
                  className={`pdb-veg-btn ${idata.isVeg ? "veg" : ""}`}
                  onClick={() => ud("isVeg", true)}
                >
                  🟢 Veg
                </button>
                <button
                  className={`pdb-veg-btn ${!idata.isVeg ? "nonveg" : ""}`}
                  onClick={() => ud("isVeg", false)}
                >
                  🔴 Non-Veg
                </button>
              </div>
            </div>
          </div>
          {idata.category === "__new" && (
            <div className="pp-field">
              <label>New Category Name</label>
              <input
                value={idata._newCat || ""}
                onChange={(e) => ud("_newCat", e.target.value)}
                placeholder="e.g. Starters"
                onBlur={(e) => {
                  if (e.target.value) ud("category", e.target.value);
                }}
              />
            </div>
          )}
          <div className="pp-field">
            <label>Description</label>
            <textarea
              value={idata.description}
              onChange={(e) => ud("description", e.target.value)}
              rows={2}
              placeholder="Short description of the dish..."
            />
          </div>
          {err && <div className="pp-error">{err}</div>}
        </div>
        <div className="pdb-modal-footer">
          <button className="pp-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="pp-btn-primary"
            onClick={handleSave}
            disabled={saving || uploading}
          >
            {saving
              ? "Saving…"
              : uploading
                ? `Uploading ${uploadPct}%…`
                : editItem
                  ? "Update Item"
                  : "Add Item"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Partner Dashboard ──────────────────────────────────────────────────────────
function PartnerDashboard({ email, onLogout }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showResModal, setShowResModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleting, setDeleting] = useState("");

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`${API}/dashboard/${encodeURIComponent(email)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setData(json.data);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [email]);

  const handleDeleteItem = async (restaurantId, itemId) => {
    if (!confirm("Delete this item?")) return;
    setDeleting(itemId);
    try {
      await fetch(`${API}/menu/${restaurantId}/item/${itemId}`, {
        method: "DELETE",
      });
      load();
    } catch (e) {
      alert("Delete failed");
    } finally {
      setDeleting("");
    }
  };

  const handleDeleteBusiness = async () => {
    if (
      !confirm(
        "WARNING: This will permanently delete your restaurant and all menu items. Continue?",
      )
    )
      return;
    try {
      const res = await fetch(`${API}/${data.partner._id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      alert("Your restaurant business has been removed.");
      window.location.reload(); // Refresh to landing page
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading)
    return (
      <div className="pdb-loading">
        <div className="pdb-spinner" />
        <span>Loading your dashboard…</span>
      </div>
    );

  if (err)
    return (
      <div className="pp-error" style={{ margin: 32 }}>
        {err}
      </div>
    );
  if (!data) return null;

  const { partner, restaurant, menu } = data;
  const cats = menu?.categories || [];
  const currentCat = cats[activeTab];
  const isLive = partner.status === "live";

  return (
    <div className="pdb-root">
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3">

  {/* Left */}
  <div className="flex items-center justify-between w-full sm:w-auto">
    <div className="pdb-topbar-title flex items-center gap-2">
      <span className="pdb-topbar-name truncate max-w-[150px] sm:max-w-none">
        {partner.restaurantName}
      </span>
      <StatusBadge status={partner.status} />
    </div>
  </div>

  {/* Right Buttons */}
  <div className="flex w-full sm:w-auto gap-2">

    <button
      className="pp-btn-outline flex-1 sm:flex-none text-center"
      onClick={load}
    >
      ↻ Refresh
    </button>

    <button
      className="pp-logout-btn flex-1 sm:flex-none flex items-center justify-center gap-1 px-3 py-2"
      onClick={onLogout}
    >
      <LogOut size={16} />
      <span>Logout</span>
    </button>

  </div>

</div>
      {!isLive && (
        <div className="pdb-banner">
          <span>⏳</span>
          <div>
            <strong>Under Review</strong>
            <p>
              Your application is being reviewed. Once approved, your restaurant
              will go live on Delish and customers in {partner.city} can order
              from you.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-4 p-3">
        <div className="w-full lg:w-[320px] flex flex-col gap-4">
          <div className="pdb-info-card">
            <div className="pdb-info-img-wrap-big">
              <img
                src={
                  partner.restaurantImage ||
                  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&auto=format&fit=crop"
                }
                alt={partner.restaurantName}
                className="pdb-info-img"
              />
              <button
                className="pdb-img-edit-btn"
                onClick={() => setShowResModal(true)}
              >
                <Edit size={14} />
              </button>
            </div>
            <div className="pdb-info-body">
              <div className="pdb-info-name">{partner.restaurantName}</div>
              <div className="pdb-info-row">
                <span>📍</span>
                {partner.city}
              </div>
              <div className="pdb-info-row">
                <span>🍽️</span>
                {partner.cuisines.slice(0, 3).join(", ")}
                {partner.cuisines.length > 3
                  ? ` +${partner.cuisines.length - 3}`
                  : ""}
              </div>
              <div className="pdb-info-row">
                <span>⏱️</span>
                {partner.deliveryTime}
              </div>
              <div className="pdb-info-row">
                <span>📧</span>
                {partner.email}
              </div>
              <div className="pdb-info-row">
                <span>📱</span>
                {partner.phone}
              </div>
              <div style={{ marginTop: 20, display: "flex", gap: 8 }}>
                <button
                  className="pp-btn-outline small"
                  onClick={() => setShowResModal(true)}
                >
                  Edit Profile
                </button>
                <button
                  className="pp-btn-outline small danger"
                  onClick={handleDeleteBusiness}
                >
                  {" "}
                  Delete
                </button>
              </div>
            </div>
          </div>
<div className="grid grid-cols-3 sm:grid-cols-3 gap-2">

  <div className="bg-white rounded-xl p-3 text-center shadow-sm">
    <strong className="block text-lg font-bold">
      {cats.reduce((s, c) => s + c.items.length, 0)}
    </strong>
    <span className="text-xs text-gray-500">Menu Items</span>
  </div>

  <div className="bg-white rounded-xl p-3 text-center shadow-sm">
    <strong className="block text-lg font-bold">
      {cats.length}
    </strong>
    <span className="text-xs text-gray-500">Categories</span>
  </div>

  <div className="bg-white rounded-xl p-3 text-center shadow-sm">
    <strong className="block text-lg font-bold">
      {isLive ? "🟢" : "🟡"}
    </strong>
    <span className="text-xs text-gray-500">
      {isLive ? "Live" : "Pending"}
    </span>
  </div>

</div>
        </div>
        <div className="flex-1">
   <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">

  <div className="pdb-menu-title text-lg font-bold">
    Menu Management
  </div>

  <button
    className="pp-btn-primary w-full sm:w-auto text-center"
    onClick={() => {
      setEditItem(null);
      setShowItemModal(true);
    }}
  >
    + Add Item
  </button>

</div>
          {cats.length > 0 && (
           <div className="flex gap-2 overflow-x-auto pb-2">
              {cats.map((c, i) => (
                <button
                  key={c.title}
                  className={`pdb-cat-tab ${activeTab === i ? "active" : ""}`}
                  onClick={() => setActiveTab(i)}
                >
                  {c.title}
                  <span className="pdb-cat-count">{c.items.length}</span>
                </button>
              ))}
            </div>
          )}
          {cats.length === 0 ||
          (currentCat && currentCat.items.length === 0) ? (
            <div className="pdb-empty">
              <div className="pdb-empty-icon">🍽️</div>
              <div className="pdb-empty-title">No items yet</div>
              <div className="pdb-empty-sub">
                Click "Add Item" to add your first menu item
              </div>
              <button
                className="pp-btn-primary"
                style={{ marginTop: 16 }}
                onClick={() => {
                  setEditItem(null);
                  setShowItemModal(true);
                }}
              >
                + Add First Item
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentCat?.items.map((item) => (
                <div key={item.id} className="pdb-item-card">
                  <div className="pdb-item-img-wrap">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="pdb-item-img"
                      />
                    ) : (
                      <div className="pdb-item-img-placeholder">📷</div>
                    )}
                    <span
                      className={`pdb-veg-dot ${item.isVeg ? "veg" : "nonveg"}`}
                    >
                      {item.isVeg ? "🟢" : "🔴"}
                    </span>
                  </div>
                  <div className="pdb-item-body">
                    <div className="pdb-item-name">{item.name}</div>
                    {item.description && (
                      <div className="pdb-item-desc">{item.description}</div>
                    )}
                    <div className="pdb-item-price">₹{item.price}</div>
                  </div>
             <div className="flex gap-2 mt-2">

  <button
    className="flex-1 px-3 py-2 rounded-lg text-sm font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
    onClick={() => {
      setEditItem({ ...item, _cat: currentCat.title });
      setShowItemModal(true);
    }}
  >
     Edit
  </button>

  <button
    className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold bg-red-50 text-red-600 hover:bg-red-100 transition ${
      deleting === item.id ? "opacity-50 cursor-not-allowed" : ""
    }`}
    onClick={() =>
      handleDeleteItem(partner.linkedRestaurantId, item.id)
    }
    disabled={deleting === item.id}
  >
    {deleting === item.id ? "..." : " Delete"}
  </button>

</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {showItemModal && (
        <ItemModal
          restaurantId={partner.linkedRestaurantId}
          categories={cats.length ? cats : [{ title: "Our Menu", items: [] }]}
          editItem={editItem}
          onClose={() => {
            setShowItemModal(false);
            setEditItem(null);
          }}
          onSaved={() => {
            setShowItemModal(false);
            setEditItem(null);
            load();
          }}
        />
      )}
      {showResModal && (
        <RestaurantModal
          partner={partner}
          onClose={() => setShowResModal(false)}
          onSaved={() => {
            setShowResModal(false);
            load();
          }}
        />
      )}
    </div>
  );
}

// ── Admin Panel ──────────────────────────────────────────────────────────
function AdminPanel({ onBack }) {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/all`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setPartners(json.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleApprove = async (id) => {
    if (!confirm("Approve this restaurant?")) return;
    try {
      const res = await fetch(`${API}/${id}/approve`, { method: "PATCH" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to approve");
      alert("Approved successfully!");
      fetchAll();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API}/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      fetchAll();
    } catch (e) {
      alert(e.message);
    }
  };

  const stats = {
    total: partners.length,
    pending: partners.filter((p) => p.status === "pending").length,
    live: partners.filter((p) => p.status === "live").length,
  };

  const filteredItems =
    filter === "all" ? partners : partners.filter((p) => p.status === filter);

  return (
    <div className="ap-root">
      <div className="ap-sidebar">
        <div className="ap-logo">
          🍴 Admin <em>Panel</em>
        </div>
        <div className="ap-nav">
          <button
            className={`ap-nav-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            <LayoutDashboard size={18} /> All Applications
          </button>
          <button
            className={`ap-nav-btn ${filter === "pending" ? "active" : ""}`}
            onClick={() => setFilter("pending")}
          >
            <Clock size={18} /> Pending Review{" "}
            {stats.pending > 0 && (
              <span className="ap-badge">{stats.pending}</span>
            )}
          </button>
          <button
            className={`ap-nav-btn ${filter === "live" ? "active" : ""}`}
            onClick={() => setFilter("live")}
          >
            <CheckCircle size={18} /> Live Restaurants
          </button>
        </div>
        <button className="ap-back" onClick={onBack}>
          ← Exit Admin
        </button>
      </div>
      <div className="ap-content">
        <div className="ap-header">
          <h2>Application Management</h2>
          <div className="ap-stats">
            <div className="ap-stat-card">
              <strong>{stats.total}</strong>
              <span>Total</span>
            </div>
            <div className="ap-stat-card warning">
              <strong>{stats.pending}</strong>
              <span>Pending</span>
            </div>
            <div className="ap-stat-card success">
              <strong>{stats.live}</strong>
              <span>Live</span>
            </div>
          </div>
        </div>
        {loading ? (
          <div className="ap-loading">Loading applications...</div>
        ) : error ? (
          <div className="ap-error">{error}</div>
        ) : (
          <div className="ap-table-wrap">
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Restaurant</th>
                  <th>Owner</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="ap-res-cell">
                        <strong>{p.restaurantName}</strong>
                        <span>ID: {p.linkedRestaurantId}</span>
                      </div>
                    </td>
                    <td>
                      {p.ownerName}
                      <br />
                      <small>{p.email}</small>
                    </td>
                    <td>{p.city}</td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="ap-actions">
                        {p.status === "pending" && (
                          <button
                            className="ap-btn approve"
                            onClick={() => handleApprove(p._id)}
                          >
                            Approve
                          </button>
                        )}
                        {p.status !== "live" && p.status !== "rejected" && (
                          <button
                            className="ap-btn reject"
                            onClick={() =>
                              handleUpdateStatus(p._id, "rejected")
                            }
                          >
                            Reject
                          </button>
                        )}
                        {p.status === "live" && <span>✅ Live</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function PartnerPortal() {
  const { user, isLoggedIn, logout } = useAuth();
  const [view, setView] = useState("home");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialCheck, setInitialCheck] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [statusData, setStatusData] = useState(null);
  const [dashEmail, setDashEmail] = useState("");

  const [resImgFile, setResImgFile] = useState(null);
  const [resImgPreview, setResImgPreview] = useState("");

  const [form, setForm] = useState({
    restaurantName: "",
    city: "",
    address: "",
    cuisines: [],
    deliveryTime: "30–40 mins",
    ownerName: "",
    email: "",
    phone: "",
    fssaiLicense: "",
    panNumber: "",
    gstNumber: "",
    bankAccountNumber: "",
    ifscCode: "",
    restaurantImage: "",
  });

  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }));
  const toggleCuisine = (c) =>
    setForm((p) => ({
      ...p,
      cuisines: p.cuisines.includes(c)
        ? p.cuisines.filter((x) => x !== c)
        : [...p.cuisines, c],
    }));
  const nextStep = () => step < STEPS.length && setStep((s) => s + 1);
  const prevStep = () => step > 1 && setStep((s) => s - 1);

  useEffect(() => {
    const checkUserStatus = async () => {
      if (!isLoggedIn || !user?.email) {
        setInitialCheck(false);
        setStatusData(null);
        setView("home");
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `${API}/status/${encodeURIComponent(user.email)}`,
        );
        const data = await res.json();
        if (res.ok && data.data) {
          setStatusData(data.data);
          setDashEmail(user.email);
          if (data.data.status === "live") setView("dashboard");
          else setView("status");
        } else {
          setForm((prev) => ({
            ...prev,
            ownerName: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
          }));
          setStatusData(null);
          setView("home");
        }
      } catch (err) {
        console.error("Status check failed", err);
      } finally {
        setLoading(false);
        setInitialCheck(false);
      }
    };
    checkUserStatus();
  }, [isLoggedIn, user]);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      let finalImg = "";
      if (resImgFile) {
        finalImg = await uploadToCloudinary(resImgFile);
      }
      const res = await fetch(`${API}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, restaurantImage: finalImg }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Submission failed");
      setResult(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminAuth = () => {
    const pw = prompt("Enter Admin Password:");
    if (pw === "0000") setView("admin");
    else if (pw !== null) alert("Incorrect password.");
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [view]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="pp-form-section px-2">
            <h3>Restaurant Information</h3>
            <p className="pp-form-subtitle">Tell us about your restaurant</p>
            <div className="pp-form-card">
              <div className="pp-field" style={{ marginBottom: 20 }}>
                <label>Restaurant Cover Image</label>
                <div
                  className="pp-res-upload"
                  onClick={() => document.getElementById("resImg").click()}
                >
                  {resImgPreview ? (
                    <img src={resImgPreview} className="pp-res-preview" />
                  ) : (
                    <div className="pp-res-placeholder">
                      <span>📷</span>
                      <span>Click to upload cover photo</span>
                    </div>
                  )}
                  <input
                    id="resImg"
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files[0];
                      if (f) {
                        setResImgFile(f);
                        setResImgPreview(URL.createObjectURL(f));
                      }
                    }}
                  />
                </div>
              </div>
              <div className="pp-field-row2">
                <div className="pp-field">
                  <label>Restaurant Name *</label>
                  <input
                    type="text"
                    value={form.restaurantName}
                    onChange={(e) => update("restaurantName", e.target.value)}
                    placeholder="e.g. Spice Garden"
                  />
                </div>
                <div className="pp-field">
                  <label>City *</label>
                  <select
                    value={form.city}
                    onChange={(e) => update("city", e.target.value)}
                  >
                    <option value="">Select city</option>
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="pp-field">
                <label>Full Address *</label>
                <textarea
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  rows={3}
                  placeholder="Street, Area, Landmark..."
                />
              </div>
              <div className="pp-field">
                <label>Average Delivery Time</label>
                <select
                  value={form.deliveryTime}
                  onChange={(e) => update("deliveryTime", e.target.value)}
                >
                  {[
                    "15–20 mins",
                    "20–30 mins",
                    "30–40 mins",
                    "40–50 mins",
                    "50–60 mins",
                  ].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pp-field">
                <label>Cuisines Served</label>
                <div className="pp-cuisine-chips">
                  {CUISINES_LIST.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`pp-chip ${form.cuisines.includes(c) ? "active" : ""}`}
                      onClick={() => toggleCuisine(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="pp-form-section">
            <h3>Owner Details</h3>
            <p className="pp-form-subtitle">
              We'll use this to contact you about your application
            </p>
            <div className="pp-form-card">
              <div className="pp-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={form.ownerName}
                  onChange={(e) => update("ownerName", e.target.value)}
                  placeholder="Your full name"
                />
              </div>
              <div className="pp-field-row2">
                <div className="pp-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    placeholder="partner@example.com"
                    disabled
                  />
                </div>
                <div className="pp-field">
                  <label>Mobile Number *</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="pp-form-section">
            <h3>Compliance Documents</h3>
            <p className="pp-form-subtitle">
              Keep these ready for a faster review process
            </p>
            <div className="pp-form-card">
              <div className="pp-field-row2">
                <div className="pp-field">
                  <label>FSSAI License Number</label>
                  <input
                    type="text"
                    value={form.fssaiLicense}
                    onChange={(e) => update("fssaiLicense", e.target.value)}
                    placeholder="14-digit FSSAI number"
                  />
                </div>
                <div className="pp-field">
                  <label>PAN Card Number</label>
                  <input
                    type="text"
                    value={form.panNumber}
                    onChange={(e) => update("panNumber", e.target.value)}
                    placeholder="ABCDE1234F"
                  />
                </div>
              </div>
              <div className="pp-field">
                <label>GST Number</label>
                <input
                  type="text"
                  value={form.gstNumber}
                  onChange={(e) => update("gstNumber", e.target.value)}
                  placeholder="22AAAAA0000A1Z5"
                />
              </div>
              <div className="pp-doc-note">
                <span>📄</span>
                <span>
                  Don't have FSSAI?{" "}
                  <a
                    href="https://foscos.fssai.gov.in"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Apply here →
                  </a>
                </span>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="pp-form-section">
            <h3>Bank Details</h3>
            <p className="pp-form-subtitle">
              Earnings will be transferred directly to this account
            </p>
            <div className="pp-form-card">
              <div className="pp-field-row2">
                <div className="pp-field">
                  <label>Bank Account Number</label>
                  <input
                    type="text"
                    value={form.bankAccountNumber}
                    onChange={(e) =>
                      update("bankAccountNumber", e.target.value)
                    }
                    placeholder="Account number"
                  />
                </div>
                <div className="pp-field">
                  <label>IFSC Code</label>
                  <input
                    type="text"
                    value={form.ifscCode}
                    onChange={(e) => update("ifscCode", e.target.value)}
                    placeholder="HDFC0001234"
                  />
                </div>
              </div>
            </div>
            <div className="pp-summary-card">
              <div className="pp-summary-title">Application Summary</div>
              <div className="pp-summary-grid">
                <div className="pp-summary-item">
                  <span>Restaurant</span>
                  <strong>{form.restaurantName || "—"}</strong>
                </div>
                <div className="pp-summary-item">
                  <span>City</span>
                  <strong>{form.city || "—"}</strong>
                </div>
                <div className="pp-summary-item">
                  <span>Cuisines</span>
                  <strong>
                    {form.cuisines.slice(0, 3).join(", ")}
                    {form.cuisines.length > 3
                      ? ` +${form.cuisines.length - 3}`
                      : "" || "—"}
                  </strong>
                </div>
                <div className="pp-summary-item">
                  <span>Owner</span>
                  <strong>{form.ownerName || "—"}</strong>
                </div>
                <div className="pp-summary-item">
                  <span>Email</span>
                  <strong>{form.email || "—"}</strong>
                </div>
                <div className="pp-summary-item">
                  <span>Phone</span>
                  <strong>{form.phone || "—"}</strong>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (initialCheck)
    return (
      <div className="pdb-loading">
        <div className="pdb-spinner" />
        <span>Syncing your Delish Partner account…</span>
      </div>
    );
  if (view === "admin") return <AdminPanel onBack={() => setView("home")} />;

  return (
    <div className="pp-root">
      <PartnerNav
        setView={setView}
        handleAdminAuth={handleAdminAuth}
        statusData={statusData}
      />

      {result && (
        <main className="pp-success-wrap">
          <div className="pp-success-card">
            <div className="pp-success-icon">🎉</div>
            <h2>Application Submitted!</h2>
            <p>
              Thank you, <strong>{result.ownerName}</strong>! We've received
              your application for <strong>{result.restaurantName}</strong>.
            </p>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                alignItems: "center",
                marginBottom: 32,
              }}
            >
              <div className="pp-success-pill">
                <span>Application ID:</span>
                <code>{result._id}</code>
              </div>
              <div className="pp-success-pill">
                <span>Status:</span>
                <StatusBadge status={result.status} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
              <button
                className="pp-btn-primary"
                onClick={() => window.location.reload()}
              >
                Go to My Dashboard →
              </button>
            </div>
          </div>
        </main>
      )}

      {(view === "dashboard" || statusData?.status === "live") && dashEmail && (
        <PartnerDashboard email={dashEmail} onLogout={logout} />
      )}

      {(view === "status" || (statusData && statusData.status !== "live")) &&
        statusData &&
        view !== "dashboard" && (
          <main className="pp-status-wrap">
            <div className="pp-status-card">
              <div className="pp-status-icon">
                {statusData.status === "live"
                  ? "🎉"
                  : statusData.status === "rejected"
                    ? "❌"
                    : "⏳"}
              </div>
              <h2>Application Status</h2>
              <p>
                Welcome back, <strong>{statusData.ownerName}</strong>. Here is
                the latest update on{" "}
                <strong>{statusData.restaurantName}</strong>.
              </p>
              <div className="pp-status-result">
                <div className="pp-review-row">
                  <span>Restaurant</span>
                  <strong>{statusData.restaurantName}</strong>
                </div>
                <div className="pp-review-row">
                  <span>Location</span>
                  <strong>{statusData.city}</strong>
                </div>
                <div className="pp-review-row">
                  <span>Applied on</span>
                  <strong>
                    {new Date(statusData.createdAt).toLocaleDateString()}
                  </strong>
                </div>
                <div
                  className="pp-review-row"
                  style={{ borderBottom: "none", marginTop: 8 }}
                >
                  <span>Application Status</span>
                  <StatusBadge status={statusData.status} />
                </div>
                <div className="pp-status-info-box">
                  {statusData.status === "pending" && (
                    <p>
                      Our verification team is currently reviewing your
                      documents. You'll receive an email at{" "}
                      <strong>{statusData.email}</strong> once we're done.
                    </p>
                  )}
                  {statusData.status === "live" && (
                    <p>
                      Congratulations! Your restaurant is now live and accepting
                      orders on Delish.
                    </p>
                  )}
                  {statusData.status === "rejected" && (
                    <p>
                      Unfortunately, your application was not approved. Please
                      contact support.
                    </p>
                  )}
                </div>
              </div>
              {statusData.status === "live" && (
                <button
                  className="pp-btn-primary"
                  style={{ width: "100%", marginTop: 24 }}
                  onClick={() => setView("dashboard")}
                >
                  Open Partner Dashboard →
                </button>
              )}
            </div>
          </main>
        )}

      {view === "home" && !statusData && (
        <>
          <section className="pp-hero">
            <div className="pp-hero-overlay" />
            <div className="pp-hero-inner">
              <div className="pp-hero-left">
                <div className="pp-logo">
                  🍴 <span>Delish</span> <em>Partner</em>
                </div>
                <h1>
                  Grow Your Restaurant
                  <br />
                  Business with <span className="pp-accent">Delish</span>
                </h1>
                <p>
                  Join 5,00,000+ restaurant partners and reach millions of
                  hungry customers near you.
                </p>
                <div className="pp-hero-btns">
                  <button
                    className="pp-btn-primary large"
                    onClick={() => setView("apply")}
                  >
                    Register Your Restaurant
                  </button>
                  {!isLoggedIn && (
                    <p
                      style={{
                        marginTop: 16,
                        color: "rgba(255,255,255,0.7)",
                        fontSize: "0.9rem",
                      }}
                    >
                      Already applied?{" "}
                      <span
                        style={{
                          color: "#fff",
                          cursor: "pointer",
                          textDecoration: "underline",
                        }}
                        onClick={() => alert("Please login to check status")}
                      >
                        Login to check status
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <div className="pp-hero-right">
                <div className="pp-floating-card c1">🍕 +24 orders today</div>
                <div className="pp-floating-card c2">⭐ 4.8 rating</div>
                <div className="pp-floating-card c3">💰 ₹8,240 earned</div>
              </div>
            </div>
          </section>
          <section className="pp-stats">
            {[
              { n: "5L+", l: "Restaurant Partners" },
              { n: "100M+", l: "Customers on Delish" },
              { n: "700+", l: "Cities Covered" },
              { n: "24h", l: "Onboarding Time" },
            ].map((s) => (
              <div className="pp-stat" key={s.l}>
                <span className="pp-stat-n">{s.n}</span>
                <span className="pp-stat-l">{s.l}</span>
              </div>
            ))}
          </section>
          <section className="pp-steps-docs">
            <div className="pp-steps-docs-inner">
              <div className="pp-steps-col">
                <div className="pp-sub-label">In just 3 easy steps</div>
                <h2>
                  Get your restaurant
                  <br />
                  delivery-ready in 24hrs!
                </h2>
                <div className="pp-orange-bar" />
                <div className="pp-step-list">
                  {[
                    { label: "Step 1", title: "Fill the Registration Form" },
                    { label: "Step 2", title: "Submit Your Documents" },
                    { label: "Step 3", title: "Go Live & Start Earning" },
                  ].map((s) => (
                    <div className="pp-step-row" key={s.label}>
                      <div className="pp-step-dot" />
                      <div className="pp-step-content">
                        <div className="pp-step-label">{s.label}</div>
                        <div className="pp-step-title">{s.title}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pp-docs-col">
                <div className="pp-sub-label">
                  For an easy form filling process,
                </div>
                <p>you can keep these documents handy.</p>
                {[
                  { name: "FSSAI License copy", apply: true },
                  { name: "Your Restaurant menu", apply: false },
                  { name: "Bank details", apply: false },
                  { name: "GSTIN", apply: true },
                  { name: "PAN card copy", apply: false },
                ].map((d) => (
                  <div className="pp-doc-item" key={d.name}>
                    <div className="pp-doc-bullet" />
                    <span>{d.name}</span>
                    {d.apply && (
                      <span className="pp-doc-apply">Apply Here</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section className="pp-benefits">
            <div className="pp-benefits-inner">
              <div className="pp-section-tag">Why Partner with Delish?</div>
              <h2>
                Tools built for your <span className="pp-accent">success</span>
              </h2>
              <div className="pp-benefits-grid">
                {[
                  {
                    icon: "📊",
                    title: "Live Dashboard",
                    desc: "Track orders, earnings, and ratings in real time.",
                  },
                  {
                    icon: "🎯",
                    title: "Targeted Ads",
                    desc: "Run offers and ads to attract more customers in your area.",
                  },
                  {
                    icon: "💸",
                    title: "Daily Payouts",
                    desc: "Receive your earnings directly to your bank account every day.",
                  },
                  {
                    icon: "🛡️",
                    title: "Partner Support",
                    desc: "24/7 dedicated support team to help you with any issues.",
                  },
                  {
                    icon: "📦",
                    title: "Packaging Help",
                    desc: "Get Delish-branded packaging at discounted rates.",
                  },
                  {
                    icon: "📈",
                    title: "Growth Insights",
                    desc: "AI-powered tips to grow your sales and customer base.",
                  },
                ].map((b, i) => (
                  <div className="pp-benefit-card" key={i}>
                    <span className="pp-benefit-icon">{b.icon}</span>
                    <h4>{b.title}</h4>
                    <p>{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section className="pp-cta">
            <h2>Ready to start growing?</h2>
            <p>Join thousands of restaurants already thriving on Delish.</p>
            <button
              className="pp-btn-primary large"
              onClick={() => setView("apply")}
            >
              Register Now — It's Free
            </button>
          </section>
        </>
      )}

      {view === "apply" && (
        <div className="pp-reg-page">
          <div className="pp-reg-sidebar">
            <button
              className="pp-back-link"
              onClick={() => {
                setView("home");
                setStep(1);
              }}
            >
              ← Back to home
            </button>
            <div className="pp-reg-sidebar-brand">
              <span className="pp-reg-brand-icon">🍴</span>
              <div>
                <div className="pp-reg-brand-name">
                  Delish <em>Partner</em>
                </div>
                <div className="pp-reg-brand-sub">Restaurant Registration</div>
              </div>
            </div>
            <h2 className="pp-reg-sidebar-title">
              Get your restaurant live in 24 hours
            </h2>
            <p className="pp-reg-sidebar-desc">
              Join 5,00,000+ restaurants earning with Delish every day.
            </p>
            <div className="pp-sidebar-steps">
              {STEPS.map((s, i) => (
                <div
                  key={s.id}
                  className={`pp-sidebar-step ${step === s.id ? "current" : ""} ${step > s.id ? "done" : ""}`}
                >
                  <div className="pp-sidebar-step-indicator">
                    <div className="pp-sidebar-step-dot">
                      {step > s.id ? "✓" : i + 1}
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className="pp-sidebar-step-vline" />
                    )}
                  </div>
                  <div className="pp-sidebar-step-text">
                    <div className="pp-sidebar-step-num">Step {i + 1}</div>
                    <div className="pp-sidebar-step-name">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="pp-reg-sidebar-footer">
              Need help?{" "}
              <a href="mailto:partner@delish.in">partner@delish.in</a>
            </div>
          </div>
          <div className="pp-reg-form-panel">
            <div className="pp-reg-progress">
              <div
                className="pp-reg-progress-bar"
                style={{ width: `${(step / STEPS.length) * 100}%` }}
              />
            </div>
            <div className="pp-reg-form-inner">
              <div className="pp-reg-step-label">
                Step {step} of {STEPS.length}
              </div>
              {renderStep()}
              {error && <div className="pp-error">{error}</div>}
              <div className="pp-reg-form-nav">
                {step > 1 && (
                  <button className="pp-btn-ghost" onClick={prevStep}>
                    ← Previous
                  </button>
                )}
                {step < STEPS.length ? (
                  <button className="pp-btn-primary" onClick={nextStep}>
                    Continue →
                  </button>
                ) : (
                  <button
                    className="pp-btn-primary"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? "Submitting…" : "Submit Application"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <PartnerFooter />
    </div>
  );
}

function PartnerNav({ setView, handleAdminAuth, statusData }) {
  return (
    <nav className="pp-nav">
      <div className="pp-nav-brand" onClick={() => setView("home")}>
        <span className="pp-nav-icon">🍴</span>
        <span>
          Delish <em>Partner</em>
        </span>
      </div>
      <div className="hidden md:flex items-center gap-3">
        <button className="pp-nav-admin-btn" onClick={handleAdminAuth}>
          <ShieldCheck size={16} /> Admin
        </button>
        {statusData ? (
          <button
            onClick={() =>
              setView(statusData.status === "live" ? "dashboard" : "status")
            }
          >
            My Dashboard
          </button>
        ) : (
          <button onClick={() => setView("home")}>Home</button>
        )}
        {!statusData && (
          <button className="pp-nav-cta" onClick={() => setView("apply")}>
            Register Now
          </button>
        )}
      </div>
    </nav>
  );
}

function PartnerFooter() {
  return <footer className="pp-footer"></footer>;
}
