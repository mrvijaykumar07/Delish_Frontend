import { useEffect, useRef } from 'react';
import { X, Tag, Copy, Check } from 'lucide-react';
import { useState } from 'react';

const OFFERS = [
  {
    code: 'FLAT60',
    title: '60% OFF up to ₹120',
    desc: 'Use code FLAT60 on your first order. Min order ₹199.',
    color: '#fc8019',
    bg: '#fff7ed',
    emoji: '🎉',
  },
  {
    code: 'SWIGGY50',
    title: '50% OFF up to ₹100',
    desc: 'Get flat 50% off on orders above ₹299. Valid for all users.',
    color: '#60b246',
    bg: '#f0fdf4',
    emoji: '🍔',
  },
  {
    code: 'FREEDEL',
    title: 'FREE Delivery',
    desc: 'No delivery charge on your next 3 orders. Min order ₹149.',
    color: '#3b82f6',
    bg: '#eff6ff',
    emoji: '🛵',
  },
  {
    code: 'NEWUSER',
    title: 'Extra 20% OFF',
    desc: 'New user special discount. Get 20% off on your first 5 orders.',
    color: '#8b5cf6',
    bg: '#f5f3ff',
    emoji: '✨',
  },
  {
    code: 'WEEKEND30',
    title: '30% OFF on Weekends',
    desc: 'Enjoy weekend discounts every Sat & Sun. Max discount ₹80.',
    color: '#ec4899',
    bg: '#fdf2f8',
    emoji: '🎊',
  },
];

const OfferCard = ({ offer }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(offer.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="rounded-2xl p-4 mb-3 border-2"
      style={{ backgroundColor: offer.bg, borderColor: offer.color + '40' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
            style={{ backgroundColor: offer.color + '20' }}
          >
            {offer.emoji}
          </div>
          <div>
            <p className="font-black text-[#282c3f] text-sm">{offer.title}</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{offer.desc}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t" style={{ borderColor: offer.color + '30' }}>
        <div className="flex items-center gap-1.5">
          <Tag size={12} style={{ color: offer.color }} />
          <span className="font-black text-sm tracking-wider" style={{ color: offer.color }}>{offer.code}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
          style={{
            backgroundColor: copied ? '#60b246' : offer.color,
            color: 'white',
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied!' : 'Copy Code'}
        </button>
      </div>
    </div>
  );
};

const OffersModal = ({ onClose }) => {
  const panelRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[200] flex justify-end bg-black/50 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ animation: 'fadeInUp 0.15s ease' }}
    >
      <div
        ref={panelRef}
        className="bg-white w-full max-w-[420px] h-full shadow-2xl flex flex-col"
        style={{ animation: 'slideInRight 0.25s ease' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-black text-[#282c3f] text-lg">Offers & Coupons</h2>
            <p className="text-xs text-gray-400 mt-0.5">Copy a code and apply at checkout</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Offer list */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {OFFERS.map(offer => (
            <OfferCard key={offer.code} offer={offer} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OffersModal;
