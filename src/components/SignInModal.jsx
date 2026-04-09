import { useEffect, useRef, useState } from 'react';
import { X, Zap, Phone, ArrowLeft, Loader, CheckCircle, User, Mail } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// ── OTP digit input — single input styled as segmented boxes ──────────────
const OtpInput = ({ value, onChange }) => {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    onChange(val);
  };

  // Render 6 visual boxes on top of a hidden input
  const digits = value.split('');
  while (digits.length < 6) digits.push('');

  return (
    <div className="relative flex justify-center gap-3 cursor-text" onClick={() => inputRef.current?.focus()}>
      {/* Hidden real input */}
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        maxLength={6}
        value={value}
        onChange={handleChange}
        autoFocus
        className="absolute inset-0 opacity-0 w-full h-full cursor-text z-10"
        style={{ fontSize: '0' }}
      />
      {/* Visual boxes */}
      {digits.map((d, i) => (
        <div
          key={i}
          className={`w-11 h-12 flex items-center justify-center text-xl font-black rounded-xl border-2 transition-all ${
            d
              ? 'border-[#fc8019] bg-orange-50 text-[#fc8019]'
              : value.length === i
              ? 'border-[#fc8019] bg-white shadow-[0_0_0_3px_rgba(252,128,25,0.15)]'
              : 'border-gray-200 bg-white text-gray-800'
          }`}
        >
          {d || (value.length === i ? <span className="w-0.5 h-5 bg-[#fc8019] animate-pulse rounded-full block" /> : '')}
        </div>
      ))}
    </div>
  );
};


// ── Resend timer ───────────────────────────────────────────────────────────
const ResendTimer = ({ onResend }) => {
  const [secs, setSecs] = useState(30);
  useEffect(() => {
    if (secs <= 0) return;
    const t = setTimeout(() => setSecs(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs]);
  return (
    <p className="text-xs text-center text-gray-400 mt-3">
      {secs > 0 ? (
        <>Resend OTP in <span className="text-[#fc8019] font-bold">{secs}s</span></>
      ) : (
        <button className="text-[#fc8019] font-bold hover:underline"
          onClick={() => { onResend(); setSecs(30); }}>
          Resend OTP
        </button>
      )}
    </p>
  );
};

// ── Main Modal ─────────────────────────────────────────────────────────────
const SignInModal = ({ onClose, onSuccess }) => {
  const overlayRef = useRef(null);
  const [tab, setTab]   = useState('phone'); // 'phone' | 'google-only'
  const [step, setStep] = useState('phone'); // 'phone' | 'otp' | 'profile'

  const [phone, setPhone]         = useState('');
  const [otp, setOtp]             = useState('');
  const [tempToken, setTempToken] = useState('');
  const [name, setName]           = useState('');
  const [email, setEmail]         = useState('');
  const [demoOtp, setDemoOtp]     = useState('');

  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState(false);

  // Close on overlay click / Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = ''; };
  }, [onClose]);

  const handleOverlay = (e) => { if (e.target === overlayRef.current) onClose(); };

  // ── Step 1: Send OTP ──────────────────────────────────────────────────────
  const sendOtp = async () => {
    setError('');
    const clean = phone.replace(/\s/g, '');
    if (!/^[6-9]\d{9}$/.test(clean)) {
      setError('Enter a valid 10-digit Indian mobile number');
      return;
    }
    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/v1/auth/phone/send-otp`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ phone: clean }),
      });
      const data = await res.json();
      if (!data.success) { setError(data.message); return; }
      setDemoOtp(data.demoOtp || '');     // Show OTP in dev banner
      setStep('otp');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify OTP ────────────────────────────────────────────────────
  const verifyOtp = async () => {
    setError('');
    if (otp.length < 6) { setError('Enter the 6-digit OTP'); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/v1/auth/phone/verify-otp`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ phone: phone.replace(/\s/g, ''), otp }),
      });
      const data = await res.json();
      if (!data.success) { setError(data.message); return; }
      if (data.needsProfile) {
        setTempToken(data.tempToken);
        setStep('profile');
      } else {
        setSuccess(true);
        setTimeout(() => { onSuccess(data.token); onClose(); }, 900);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: Complete profile ───────────────────────────────────────────────
  const completeProfile = async () => {
    setError('');
    if (!name.trim()) { setError('Please enter your name'); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/v1/auth/phone/complete-profile`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ tempToken, name, email }),
      });
      const data = await res.json();
      if (!data.success) { setError(data.message); return; }
      setSuccess(true);
      setTimeout(() => { onSuccess(data.token); onClose(); }, 900);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API}/api/v1/auth/google`;
  };

  if (success) {
    return (
      <div ref={overlayRef} className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
        <div className="bg-white rounded-3xl p-8 flex flex-col items-center gap-4 shadow-2xl">
          <CheckCircle size={60} className="text-[#60b246]" strokeWidth={1.5} />
          <p className="font-black text-xl text-[#282c3f]">Logged in!</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlay}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
      style={{ animation: 'fadeInUp 0.2s ease' }}
    >
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-[420px] overflow-hidden relative">
        {/* Accent bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#fc8019] via-[#ff6b35] to-[#fc8019]" />

        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors z-10">
          <X size={17} className="text-gray-400" />
        </button>

        <div className="px-7 py-6">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-[#fc8019] rounded-xl flex items-center justify-center">
              <Zap size={16} className="text-white fill-white" />
            </div>
            <span className="font-black text-lg text-[#282c3f]">
              Deli<span className="text-[#fc8019]">sh</span>
            </span>
          </div>

          {/* ── STEP: phone ── */}
          {step === 'phone' && (
            <>
              <h2 className="text-xl font-black text-[#282c3f] mb-1">Log in or Sign up</h2>
              <p className="text-gray-400 text-xs mb-5">Get access to your Orders, Wishlist and Recommendations</p>

              {/* Phone input */}
              <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden mb-3 focus-within:border-[#fc8019] transition-colors">
                <div className="px-3 py-3 bg-gray-50 border-r border-gray-200 text-sm font-bold text-[#282c3f] flex-shrink-0 flex items-center gap-1.5">
                  <span>🇮🇳</span> +91
                </div>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="Enter mobile number"
                  value={phone}
                  onChange={e => { setPhone(e.target.value.replace(/\D/g, '')); setError(''); }}
                  onKeyDown={e => e.key === 'Enter' && sendOtp()}
                  className="flex-1 px-4 py-3 text-sm text-[#282c3f] outline-none bg-white placeholder-gray-400"
                  autoFocus
                />
              </div>

              {error && <p className="text-red-500 text-xs mb-3">{error}</p>}

              <button
                onClick={sendOtp}
                disabled={loading || phone.length < 10}
                className="w-full bg-[#fc8019] hover:bg-orange-600 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-all text-sm mb-4 flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                {loading ? <Loader size={16} className="animate-spin" /> : <Phone size={16} />}
                {loading ? 'Sending OTP…' : 'Send OTP'}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400">OR</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              {/* Google */}
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-[#282c3f] font-semibold py-3.5 rounded-xl transition-all text-sm active:scale-[0.98]"
              >
                <svg width="17" height="17" viewBox="0 0 48 48">
                  <path fill="#4285F4" d="M47.5 24.5c0-1.6-.2-3.2-.4-4.8H24v9.1h13.2c-.6 3-2.3 5.6-4.9 7.3v6h7.9c4.6-4.3 7.3-10.6 7.3-17.6z"/>
                  <path fill="#34A853" d="M24 48c6.6 0 12.2-2.2 16.3-5.9l-7.9-6c-2.2 1.5-5.1 2.4-8.4 2.4-6.5 0-12-4.4-13.9-10.3H2v6.2C6.1 42.7 14.5 48 24 48z"/>
                  <path fill="#FBBC05" d="M10.1 28.2c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7v-6.2H2A23.6 23.6 0 0 0 .5 24c0 3.9.9 7.5 2.5 10.7l7.1-6.5z"/>
                  <path fill="#EA4335" d="M24 9.5c3.6 0 6.8 1.2 9.3 3.6l7-7C36.2 2.2 30.6 0 24 0 14.5 0 6.1 5.3 2 13.3l8.1 6.2C12 13.9 17.5 9.5 24 9.5z"/>
                </svg>
                Continue with Google
              </button>

              <p className="text-center text-[10px] text-gray-400 mt-4 leading-relaxed">
                By continuing, you agree to our <span className="text-[#fc8019]">Terms</span> & <span className="text-[#fc8019]">Privacy Policy</span>
              </p>
            </>
          )}

          {/* ── STEP: otp ── */}
          {step === 'otp' && (
            <>
              <button onClick={() => { setStep('phone'); setOtp(''); setError(''); }}
                className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-[#fc8019] transition-colors mb-5">
                <ArrowLeft size={15} /> Back
              </button>

              <h2 className="text-xl font-black text-[#282c3f] mb-1">Enter OTP</h2>
              <p className="text-xs text-gray-400 mb-1">
                Sent to <span className="font-bold text-[#282c3f]">+91 {phone}</span>
              </p>

              {/* 🔥 Dev banner — shows OTP so you can test without SMS */}
              {demoOtp && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-3 py-2 mb-4 flex items-center gap-2">
                  <span className="text-yellow-600 text-xs font-semibold">🧪 Dev OTP:</span>
                  <span className="font-black text-yellow-700 tracking-widest text-sm">{demoOtp}</span>
                </div>
              )}

              <div className="my-5">
                <OtpInput value={otp} onChange={setOtp} />
              </div>

              {error && <p className="text-red-500 text-xs text-center mb-3">{error}</p>}

              <button
                onClick={verifyOtp}
                disabled={loading || otp.length < 6}
                className="w-full bg-[#fc8019] hover:bg-orange-600 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                {loading ? <Loader size={16} className="animate-spin" /> : null}
                {loading ? 'Verifying…' : 'Verify OTP'}
              </button>

              <ResendTimer onResend={sendOtp} />
            </>
          )}

          {/* ── STEP: profile ── */}
          {step === 'profile' && (
            <>
              <h2 className="text-xl font-black text-[#282c3f] mb-1">Complete your profile</h2>
              <p className="text-xs text-gray-400 mb-5">Tell us a bit about yourself to get started</p>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400 font-semibold block mb-1">Your Name <span className="text-red-500">*</span></label>
                  <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-[#fc8019] transition-colors">
                    <div className="px-3 py-3 bg-gray-50 border-r border-gray-200">
                      <User size={15} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="e.g. Vijay Kumar"
                      value={name}
                      onChange={e => { setName(e.target.value); setError(''); }}
                      className="flex-1 px-4 py-3 text-sm text-[#282c3f] outline-none bg-white placeholder-gray-400"
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold block mb-1">Email Address <span className="text-gray-400">(optional)</span></label>
                  <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-[#fc8019] transition-colors">
                    <div className="px-3 py-3 bg-gray-50 border-r border-gray-200">
                      <Mail size={15} className="text-gray-400" />
                    </div>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="flex-1 px-4 py-3 text-sm text-[#282c3f] outline-none bg-white placeholder-gray-400"
                    />
                  </div>
                </div>
              </div>

              {error && <p className="text-red-500 text-xs mt-3">{error}</p>}

              <button
                onClick={completeProfile}
                disabled={loading || !name.trim()}
                className="w-full mt-5 bg-[#fc8019] hover:bg-orange-600 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                {loading ? <Loader size={16} className="animate-spin" /> : null}
                {loading ? 'Saving…' : "Let's Go! 🚀"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignInModal;
