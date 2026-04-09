import { useEffect, useState } from 'react';
import { X, ChevronDown, ChevronUp, Phone, Mail, MessageCircle, HelpCircle } from 'lucide-react';

const FAQS = [
  {
    q: 'How do I track my order?',
    a: 'Once your order is placed, you can track it in real-time from the "Orders" section. You\'ll receive live updates as your order moves from preparation to delivery.',
  },
  {
    q: 'Can I cancel my order?',
    a: 'You can cancel your order within 60 seconds of placing it. After the restaurant starts preparing your food, cancellation may not be possible. Go to Orders → Select order → Cancel.',
  },
  {
    q: 'What if my order is delayed?',
    a: 'Delivery times can vary due to traffic, weather, or restaurant preparation time. If your order is significantly delayed, you\'ll receive a notification. You can also contact support.',
  },
  {
    q: 'How do I get a refund?',
    a: 'Refunds are processed automatically for eligible orders within 5-7 business days. For urgent refund requests, please contact our support team.',
  },
  {
    q: 'Can I change my delivery address?',
    a: 'Address changes may be possible before the restaurant starts preparing your order. Please contact support immediately if you need to change your address.',
  },
  {
    q: 'How do I apply a coupon code?',
    a: 'You can apply coupon codes at the checkout screen. Click on "Apply Coupon", enter the code, and the discount will be applied to your order total.',
  },
];

const FAQItem = ({ faq }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        className="w-full flex items-center justify-between py-4 text-left gap-3 hover:text-[#fc8019] transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className="text-sm font-semibold text-[#282c3f]">{faq.q}</span>
        {open
          ? <ChevronUp size={16} className="text-[#fc8019] flex-shrink-0" />
          : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />
        }
      </button>
      {open && (
        <p className="text-sm text-gray-500 leading-relaxed pb-4 pr-6 -mt-1">
          {faq.a}
        </p>
      )}
    </div>
  );
};

const HelpModal = ({ onClose }) => {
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
    >
      <div
        className="bg-white w-full max-w-[420px] h-full shadow-2xl flex flex-col"
        style={{ animation: 'slideInRight 0.25s ease' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-black text-[#282c3f] text-lg">Help & Support</h2>
            <p className="text-xs text-gray-400 mt-0.5">We're here to help you</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Contact cards */}
          <div className="px-5 py-4 grid grid-cols-3 gap-3 border-b border-gray-100">
            {[
              { icon: <Phone size={18} />, label: 'Call Us', color: '#60b246' },
              { icon: <MessageCircle size={18} />, label: 'Live Chat', color: '#fc8019' },
              { icon: <Mail size={18} />, label: 'Email', color: '#3b82f6' },
            ].map(item => (
              <button
                key={item.label}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-gray-50 hover:bg-orange-50 transition-colors group"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                  style={{ backgroundColor: item.color }}
                >
                  {item.icon}
                </div>
                <span className="text-xs font-semibold text-gray-600 group-hover:text-[#fc8019] transition-colors">{item.label}</span>
              </button>
            ))}
          </div>

          {/* FAQs */}
          <div className="px-5 py-4">
            <div className="flex items-center gap-2 mb-3">
              <HelpCircle size={16} className="text-[#fc8019]" />
              <h3 className="font-bold text-[#282c3f] text-sm">Frequently Asked Questions</h3>
            </div>
            {FAQS.map(faq => (
              <FAQItem key={faq.q} faq={faq} />
            ))}
          </div>

          {/* Footer note */}
          <div className="mx-5 mb-5 p-4 bg-orange-50 rounded-2xl border border-orange-100">
            <p className="text-xs text-gray-500 text-center">
              Still need help?{' '}
              <span className="text-[#fc8019] font-semibold cursor-pointer hover:underline">Contact our 24/7 support</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
