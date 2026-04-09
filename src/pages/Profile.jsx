import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Phone, Edit3, Save, X, LogOut, ShoppingBag, Settings, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, isLoggedIn, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [editing, setEditing]   = useState(false);
  const [name, setName]         = useState(user?.name || '');
  const [email, setEmail]       = useState(user?.email || '');
  const [saving, setSaving]     = useState(false);
  const [saveMsg, setSaveMsg]   = useState('');
  const [error, setError]       = useState('');

  if (!isLoggedIn) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="text-7xl mb-4">🔐</div>
        <h2 className="text-xl font-black text-[#282c3f] mb-2">You're not logged in</h2>
        <p className="text-gray-500 text-sm mb-6">Sign in to view and manage your profile</p>
        <Link to="/" className="px-6 py-3 bg-[#fc8019] text-white font-bold rounded-xl hover:bg-orange-600 transition-colors">
          Go to Home
        </Link>
      </div>
    );
  }

  const initials = (user.name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const handleSave = async () => {
    setError('');
    setSaving(true);
    const result = await updateProfile({ name, email });
    setSaving(false);
    if (result.success) {
      setSaveMsg('Profile updated! ✅');
      setEditing(false);
      setTimeout(() => setSaveMsg(''), 3000);
    } else {
      setError(result.message || 'Failed to update profile');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-[70px] z-40">
        <div className="content-container">
          <div className="flex items-center gap-3 h-14">
            <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
              <ArrowLeft size={20} className="text-[#282c3f]" />
            </button>
            <h1 className="font-black text-lg text-[#282c3f]">My Profile</h1>
          </div>
        </div>
      </div>

      <div className="content-container py-6">
        <div className="max-w-lg mx-auto space-y-4">

          {/* Avatar + name card */}
          <div className="bg-white rounded-2xl shadow-sm p-6 flex items-center gap-5">
            <div className="w-20 h-20 rounded-full flex-shrink-0 flex items-center justify-center text-white font-black text-2xl shadow-md"
              style={{ background: 'linear-gradient(135deg, #fc8019, #ff6b35)' }}>
              {user.avatar
                ? <img src={user.avatar} alt={user.name} referrerPolicy="no-referrer" className="w-20 h-20 rounded-full object-cover" />
                : initials
              }
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-black text-xl text-[#282c3f] truncate">{user.name || 'New User'}</h2>
              {user.phone && (
                <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                  <Phone size={12} className="text-[#fc8019]" />
                  +91 {user.phone}
                </p>
              )}
              {user.email && (
                <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5 truncate">
                  <Mail size={12} className="text-[#fc8019]" />
                  {user.email}
                </p>
              )}
            </div>
            <button
              onClick={() => { setEditing(true); setName(user.name || ''); setEmail(user.email || ''); }}
              className="p-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 transition-colors flex-shrink-0"
            >
              <Edit3 size={16} className="text-[#fc8019]" />
            </button>
          </div>

          {/* Edit form */}
          {editing && (
            <div className="bg-white rounded-2xl shadow-sm p-5" style={{ animation: 'fadeInUp 0.2s ease' }}>
              <h3 className="font-bold text-[#282c3f] mb-4 flex items-center gap-2">
                <Settings size={16} className="text-[#fc8019]" />
                Edit Profile
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400 font-semibold block mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#fc8019] transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 font-semibold block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#fc8019] transition-all"
                  />
                </div>
                {error && <p className="text-red-500 text-xs">{error}</p>}
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 bg-[#fc8019] hover:bg-orange-600 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <Save size={15} />
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button
                    onClick={() => { setEditing(false); setError(''); }}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold text-sm transition-all"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {saveMsg && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm font-semibold px-4 py-3 rounded-xl text-center">
              {saveMsg}
            </div>
          )}

          {/* Account details */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100">
              <h3 className="font-bold text-[#282c3f] text-sm">Account Details</h3>
            </div>
            <div className="divide-y divide-gray-50">
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <User size={16} className="text-[#fc8019]" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold">Full Name</p>
                  <p className="text-sm font-semibold text-[#282c3f]">{user.name || '—'}</p>
                </div>
              </div>
              {user.phone && (
                <div className="flex items-center gap-4 px-5 py-4">
                  <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Phone size={16} className="text-[#fc8019]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 font-semibold">Phone</p>
                    <p className="text-sm font-semibold text-[#282c3f]">+91 {user.phone}</p>
                  </div>
                  <span className="text-[10px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">Verified</span>
                </div>
              )}
              {user.email && (
                <div className="flex items-center gap-4 px-5 py-4">
                  <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail size={16} className="text-[#fc8019]" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-semibold">Email</p>
                    <p className="text-sm font-semibold text-[#282c3f]">{user.email}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Shield size={16} className="text-[#fc8019]" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold">Login Method</p>
                  <p className="text-sm font-semibold text-[#282c3f] capitalize">
                    {user.phone ? '📱 Phone OTP' : '🔵 Google'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <Link to="/cart"
              className="flex items-center gap-4 px-5 py-4 hover:bg-orange-50 transition-colors border-b border-gray-50"
            >
              <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center">
                <ShoppingBag size={16} className="text-[#fc8019]" />
              </div>
              <span className="text-sm font-semibold text-[#282c3f]">My Orders</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-red-50 transition-colors text-left"
            >
              <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center">
                <LogOut size={16} className="text-red-500" />
              </div>
              <span className="text-sm font-semibold text-red-500">Log Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
