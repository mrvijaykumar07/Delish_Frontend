import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Shield, ChevronRight, CheckCircle, Smartphone, CreditCard, Building2, Wallet, Banknote, Copy, Check, Loader } from 'lucide-react';
import { useCart } from '../context/CartContext';

/* ── Mini helpers ──────────────────────────────────────────────── */
const VegIcon = ({ isVeg }) => (
  <div className={`w-4 h-4 border-2 flex items-center justify-center flex-shrink-0 ${isVeg ? 'border-green-600' : 'border-red-600'}`}>
    <div className={`w-2 h-2 rounded-full ${isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
  </div>
);

const UPI_APPS = [
  { id: 'gpay',    label: 'Google Pay',  icon: '🇬',  color: '#4285F4' },
  { id: 'phonepe', label: 'PhonePe',     icon: '💜',  color: '#5f259f' },
  { id: 'paytm',   label: 'Paytm',       icon: '🔵',  color: '#00BAF2' },
  { id: 'bhim',    label: 'BHIM UPI',    icon: '🇧',  color: '#00695C' },
];

const BANKS = ['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Bank', 'Yes Bank'];

const PAYMENT_METHODS = [
  { id: 'upi',       label: 'UPI',                icon: Smartphone,  badge: 'RECOMMENDED' },
  { id: 'card',      label: 'Credit / Debit Card', icon: CreditCard,  badge: null },
  { id: 'netbanking',label: 'Net Banking',          icon: Building2,   badge: null },
  { id: 'wallet',    label: 'Wallets',              icon: Wallet,      badge: null },
  { id: 'cod',       label: 'Cash on Delivery',     icon: Banknote,    badge: null },
];

/* ── Payment success overlay ───────────────────────────────────── */
const SuccessOverlay = ({ amount, onDone }) => (
  <div className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-white px-6"
    style={{ animation: 'fadeInUp 0.3s ease' }}>
    <div className="mb-6 relative">
      <div className="w-28 h-28 rounded-full bg-green-100 flex items-center justify-center">
        <CheckCircle size={60} className="text-[#60b246]" strokeWidth={1.5} />
      </div>
      <div className="absolute -top-1 -right-1 w-8 h-8 bg-[#fc8019] rounded-full flex items-center justify-center text-white text-lg">
        🎉
      </div>
    </div>
    <h2 className="text-2xl font-black text-[#282c3f] mb-2 text-center">Order Placed!</h2>
    <p className="text-gray-500 text-center mb-1 text-sm">Your order has been placed successfully.</p>
    <p className="text-[#60b246] font-bold text-lg mb-1">₹{amount} paid</p>
    <p className="text-gray-400 text-xs mb-8">Estimated delivery: 30–45 minutes</p>

    {/* Fake delivery tracker */}
    <div className="w-full max-w-sm bg-gray-50 rounded-2xl p-5 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-3 h-3 rounded-full bg-[#60b246] ring-4 ring-green-100" />
        <p className="text-sm font-semibold text-[#282c3f]">Order confirmed</p>
        <span className="ml-auto text-xs text-gray-400">Just now</span>
      </div>
      <div className="flex items-center gap-3 mb-4 opacity-50">
        <div className="w-3 h-3 rounded-full bg-gray-300" />
        <p className="text-sm text-gray-500">Preparing your food</p>
      </div>
      <div className="flex items-center gap-3 opacity-30">
        <div className="w-3 h-3 rounded-full bg-gray-300" />
        <p className="text-sm text-gray-500">Out for delivery</p>
      </div>
    </div>

    <button
      onClick={onDone}
      className="w-full max-w-sm bg-[#fc8019] hover:bg-orange-600 text-white font-bold py-4 rounded-2xl text-base transition-all active:scale-[0.98]"
    >
      Back to Home
    </button>
  </div>
);

/* ── Main Checkout page ────────────────────────────────────────── */
const Checkout = () => {
  const { cart, totalItems, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const deliveryFee = totalPrice > 0 ? (totalPrice > 299 ? 0 : 30) : 0;
  const taxes       = Math.round(totalPrice * 0.05);
  const grandTotal  = totalPrice + deliveryFee + taxes;

  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [upiId, setUpiId]           = useState('');
  const [cardNum, setCardNum]       = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv]       = useState('');
  const [cardName, setCardName]     = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [paying, setPaying]         = useState(false);
  const [success, setSuccess]       = useState(false);

  if (!cart.length) {
    navigate('/');
    return null;
  }

  const handleApplyCoupon = () => {
    if (couponCode.trim().toUpperCase() === 'FLAT60' || couponCode.trim().toUpperCase() === 'DELISH50') {
      setCouponApplied(true);
    }
  };

  const handlePay = async () => {
    setPaying(true);
    await new Promise(r => setTimeout(r, 2200)); // simulate payment processing
    setPaying(false);
    setSuccess(true);
  };

  const handleDone = () => {
    clearCart();
    navigate('/');
  };

  const discount = couponApplied ? Math.round(grandTotal * 0.1) : 0;
  const finalTotal = grandTotal - discount;

  if (success) return <SuccessOverlay amount={finalTotal} onDone={handleDone} />;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 sticky top-[70px] z-40">
        <div className="content-container">
          <div className="flex items-center gap-3 h-14">
            <button onClick={() => navigate('/cart')} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
              <ArrowLeft size={20} className="text-[#282c3f]" />
            </button>
            <h1 className="font-black text-lg text-[#282c3f]">Payment</h1>
            <div className="ml-auto flex items-center gap-1.5 text-xs text-gray-500">
              <Shield size={13} className="text-[#60b246]" />
              <span>100% Secure</span>
            </div>
          </div>
        </div>
      </div>

      <div className="content-container py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">

          {/* ── LEFT: Payment Methods ─────────────────────────── */}
          <div className="space-y-4">

            {/* Delivery address */}
            <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center flex-shrink-0">
                <MapPin size={18} className="text-[#fc8019]" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Delivering to</p>
                <p className="text-sm font-bold text-[#282c3f]">MG Road, Bengaluru, Karnataka 560001</p>
              </div>
              <button className="text-[#fc8019] text-xs font-bold hover:underline flex-shrink-0">Change</button>
            </div>

            {/* Payment method selector */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 pt-4 pb-3 border-b border-gray-100">
                <h2 className="font-bold text-[#282c3f]">Choose Payment Method</h2>
              </div>

              <div className="flex flex-col md:flex-row">
                {/* Method tabs (left strip) */}
                <div className="flex flex-row md:flex-col md:w-52 border-b md:border-b-0 md:border-r border-gray-100 overflow-x-auto md:overflow-visible">
                  {PAYMENT_METHODS.map(m => {
                    const Icon = m.icon;
                    const active = selectedMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setSelectedMethod(m.id)}
                        className={`flex items-center gap-3 px-4 py-4 text-left flex-shrink-0 md:flex-shrink border-b border-gray-50 transition-all ${
                          active
                            ? 'bg-orange-50 border-l-4 border-l-[#fc8019] text-[#fc8019]'
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <Icon size={18} />
                        <div>
                          <p className="text-sm font-semibold whitespace-nowrap">{m.label}</p>
                          {m.badge && (
                            <span className="text-[9px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">{m.badge}</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Method content (right panel) */}
                <div className="flex-1 p-5">

                  {/* UPI */}
                  {selectedMethod === 'upi' && (
                    <div>
                      <p className="text-xs text-gray-400 font-semibold mb-3 uppercase tracking-wider">Select UPI App</p>
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        {UPI_APPS.map(app => (
                          <button
                            key={app.id}
                            onClick={() => setSelectedUpiApp(app.id)}
                            className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                              selectedUpiApp === app.id
                                ? 'border-[#fc8019] bg-orange-50'
                                : 'border-gray-100 hover:border-gray-200'
                            }`}
                          >
                            <span className="text-xl">{app.icon}</span>
                            <span className="text-sm font-semibold text-[#282c3f]">{app.label}</span>
                            {selectedUpiApp === app.id && (
                              <Check size={14} className="ml-auto text-[#fc8019]" />
                            )}
                          </button>
                        ))}
                      </div>
                      <div className="border-t border-gray-100 pt-4">
                        <p className="text-xs text-gray-400 mb-2 font-semibold">Or enter UPI ID</p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="yourupi@bank"
                            value={upiId}
                            onChange={e => setUpiId(e.target.value)}
                            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#fc8019] focus:ring-2 focus:ring-orange-100 transition-all"
                          />
                          <button className="px-4 py-2.5 bg-[#fc8019] text-white text-sm font-bold rounded-xl hover:bg-orange-600 transition-colors flex-shrink-0">
                            Verify
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card */}
                  {selectedMethod === 'card' && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-gray-400 font-semibold block mb-1">Card Number</label>
                        <input
                          type="text"
                          maxLength={19}
                          placeholder="1234 5678 9012 3456"
                          value={cardNum}
                          onChange={e => setCardNum(e.target.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim())}
                          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#fc8019] focus:ring-2 focus:ring-orange-100 transition-all font-mono tracking-widest"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-gray-400 font-semibold block mb-1">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            maxLength={5}
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={e => {
                              let v = e.target.value.replace(/\D/g,'');
                              if (v.length >= 2) v = v.slice(0,2) + '/' + v.slice(2,4);
                              setCardExpiry(v);
                            }}
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#fc8019] focus:ring-2 focus:ring-orange-100 transition-all"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-400 font-semibold block mb-1">CVV</label>
                          <input
                            type="password"
                            maxLength={3}
                            placeholder="•••"
                            value={cardCvv}
                            onChange={e => setCardCvv(e.target.value.replace(/\D/g,''))}
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#fc8019] focus:ring-2 focus:ring-orange-100 transition-all"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 font-semibold block mb-1">Name on Card</label>
                        <input
                          type="text"
                          placeholder="Full Name"
                          value={cardName}
                          onChange={e => setCardName(e.target.value)}
                          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#fc8019] focus:ring-2 focus:ring-orange-100 transition-all"
                        />
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
                        <Shield size={12} className="text-[#60b246]" />
                        <span>Your card details are secured with 256-bit encryption</span>
                      </div>
                    </div>
                  )}

                  {/* Net Banking */}
                  {selectedMethod === 'netbanking' && (
                    <div>
                      <p className="text-xs text-gray-400 font-semibold mb-3 uppercase tracking-wider">Select your Bank</p>
                      <div className="grid grid-cols-2 gap-2">
                        {BANKS.map(bank => (
                          <button
                            key={bank}
                            onClick={() => setSelectedBank(bank)}
                            className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                              selectedBank === bank
                                ? 'border-[#fc8019] bg-orange-50 text-[#fc8019]'
                                : 'border-gray-100 text-[#282c3f] hover:border-gray-200'
                            }`}
                          >
                            {bank}
                            {selectedBank === bank && <Check size={14} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Wallets */}
                  {selectedMethod === 'wallet' && (
                    <div>
                      <p className="text-xs text-gray-400 font-semibold mb-3 uppercase tracking-wider">Select Wallet</p>
                      {['Paytm Wallet', 'Amazon Pay', 'Mobikwik', 'Freecharge'].map(w => (
                        <button key={w}
                          className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-gray-100 hover:border-[#fc8019] hover:bg-orange-50 transition-all text-sm font-semibold text-[#282c3f] mb-2"
                        >
                          {w}
                          <ChevronRight size={15} className="text-gray-400" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* COD */}
                  {selectedMethod === 'cod' && (
                    <div className="text-center py-6">
                      <div className="text-5xl mb-3">💵</div>
                      <h3 className="font-bold text-[#282c3f] mb-1">Cash on Delivery</h3>
                      <p className="text-sm text-gray-500 mb-3">Pay ₹{finalTotal} in cash when your order arrives.</p>
                      <div className="bg-orange-50 border border-orange-100 rounded-xl px-4 py-3 text-xs text-[#fc8019] font-semibold">
                        Please keep exact change ready
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Bill Summary ───────────────────────────── */}
          <div className="space-y-4">

            {/* Order items */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 pt-4 pb-3 border-b border-gray-100">
                <h2 className="font-bold text-[#282c3f]">Order Summary</h2>
                <p className="text-xs text-gray-400 mt-0.5">{totalItems} item{totalItems > 1 ? 's' : ''}</p>
              </div>
              <div className="divide-y divide-gray-50 max-h-52 overflow-y-auto">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center gap-3 px-5 py-3">
                    <VegIcon isVeg={item.isVeg} />
                    <span className="flex-1 text-sm text-[#282c3f] truncate">{item.name}</span>
                    <span className="text-xs text-gray-400">×{item.quantity}</span>
                    <span className="text-sm font-bold text-[#282c3f]">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Coupon */}
            <div className="bg-white rounded-2xl shadow-sm px-5 py-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter coupon code (try FLAT60)"
                  value={couponCode}
                  onChange={e => { setCouponCode(e.target.value); setCouponApplied(false); }}
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#fc8019] focus:ring-2 focus:ring-orange-100 transition-all"
                />
                <button
                  onClick={handleApplyCoupon}
                  className="px-4 py-2.5 text-[#fc8019] font-bold text-sm hover:bg-orange-50 rounded-xl transition-colors flex-shrink-0"
                >
                  Apply
                </button>
              </div>
              {couponApplied && (
                <div className="flex items-center gap-2 mt-2 text-[#60b246] text-xs font-semibold">
                  <Check size={13} />
                  Coupon applied! 10% off (−₹{discount})
                </div>
              )}
            </div>

            {/* Bill breakdown */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 pt-4 pb-3 border-b border-gray-100">
                <h2 className="font-bold text-[#282c3f]">Bill Details</h2>
              </div>
              <div className="px-5 py-4 space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Item Total</span>
                  <span className="font-semibold text-[#282c3f]">₹{totalPrice}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Delivery Fee</span>
                  {deliveryFee === 0 ? (
                    <div className="flex items-center gap-2">
                      <span className="line-through text-gray-400 text-xs">₹30</span>
                      <span className="font-semibold text-[#60b246]">FREE</span>
                    </div>
                  ) : (
                    <span className="font-semibold text-[#282c3f]">₹{deliveryFee}</span>
                  )}
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Taxes & Charges (5%)</span>
                  <span className="font-semibold text-[#282c3f]">₹{taxes}</span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-sm text-[#60b246]">
                    <span>Coupon Discount</span>
                    <span className="font-semibold">−₹{discount}</span>
                  </div>
                )}
                <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between">
                  <span className="font-black text-[#282c3f]">To Pay</span>
                  <span className="font-black text-[#282c3f] text-lg">₹{finalTotal}</span>
                </div>
              </div>
            </div>

            {/* Pay button */}
            <button
              id="pay-now-btn"
              onClick={handlePay}
              disabled={paying}
              className="w-full bg-[#fc8019] hover:bg-orange-600 disabled:opacity-75 text-white font-black py-4 rounded-2xl text-base transition-all shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-3"
            >
              {paying ? (
                <>
                  <Loader size={20} className="animate-spin" />
                  Processing Payment…
                </>
              ) : (
                <>
                  <Shield size={18} className="opacity-80" />
                  Pay ₹{finalTotal} Securely
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-gray-400">
              🔒 Secured by 256-bit SSL encryption · By paying you agree to our{' '}
              <span className="text-[#fc8019] cursor-pointer hover:underline">Terms</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
