import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, Tag, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';

const VegIcon = ({ isVeg }) => (
  <div className={`w-4 h-4 border-2 flex items-center justify-center flex-shrink-0 ${isVeg ? 'border-green-600' : 'border-red-600'}`}>
    <div className={`w-2 h-2 rounded-full ${isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
  </div>
);

const Cart = () => {
  const { cart, addItem, removeItem, deleteItem, clearCart, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();

  const deliveryFee = totalPrice > 0 ? (totalPrice > 299 ? 0 : 30) : 0;
  const taxes = Math.round(totalPrice * 0.05);
  const grandTotal = totalPrice + deliveryFee + taxes;

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="text-2xl font-black text-[#282c3f] mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 max-w-xs">
          Add items from a restaurant or store to start a new cart
        </p>
        <Link
          to="/"
          id="browse-restaurants-btn"
          className="flex items-center gap-2 px-8 py-4 bg-[#fc8019] text-white font-bold rounded-xl hover:bg-orange-600 transition-colors shadow-lg hover:shadow-xl text-base"
        >
          <ShoppingBag size={18} />
          Browse Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="content-container py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/" className="p-2 rounded-full hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="font-black text-xl text-[#282c3f]">Your Cart</h1>
          <p className="text-sm text-gray-500">{totalItems} item{totalItems > 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Delivery Address */}
      <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm flex items-center gap-3">
        <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center flex-shrink-0">
          <MapPin size={18} className="text-[#fc8019]" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold text-[#282c3f]">Delivering to</p>
          <p className="text-xs text-gray-500">MG Road, Bengaluru, Karnataka 560001</p>
        </div>
        <button className="text-[#fc8019] text-sm font-bold hover:underline">Change</button>
      </div>

      {/* Cart Items */}
      <div className="bg-white rounded-2xl shadow-sm mb-4 overflow-hidden">
        <div className="px-4 pt-4 pb-2 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-[#282c3f]">Order Summary</h2>
          <button
            id="clear-cart-btn"
            onClick={clearCart}
            className="text-xs text-red-500 hover:text-red-700 font-semibold hover:underline transition-colors"
          >
            Clear all
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {cart.map(item => (
            <div key={item.id} id={`cart-item-${item.id}`} className="flex items-center gap-4 px-4 py-4">
              {/* Veg/Non-veg */}
              <VegIcon isVeg={item.isVeg} />

              {/* Name and price */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#282c3f] text-sm truncate">{item.name}</p>
                <p className="text-[#282c3f] text-sm font-bold mt-0.5">₹{item.price}</p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-2 bg-[#60b246] rounded-lg overflow-hidden flex-shrink-0">
                <button
                  id={`cart-minus-${item.id}`}
                  onClick={() => removeItem(item.id)}
                  className="px-2.5 py-1.5 text-white hover:bg-green-700 transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="text-white font-bold text-sm min-w-[16px] text-center">{item.quantity}</span>
                <button
                  id={`cart-plus-${item.id}`}
                  onClick={() => addItem(item)}
                  className="px-2.5 py-1.5 text-white hover:bg-green-700 transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Subtotal */}
              <div className="text-right flex-shrink-0 min-w-[60px]">
                <p className="text-sm font-bold text-[#282c3f]">₹{item.price * item.quantity}</p>
              </div>

              {/* Delete */}
              <button
                id={`cart-delete-${item.id}`}
                onClick={() => deleteItem(item.id)}
                className="p-1.5 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Offers */}
      <div className="bg-white rounded-2xl shadow-sm mb-4 px-4 py-4 flex items-center gap-3">
        <div className="w-9 h-9 bg-orange-50 rounded-full flex items-center justify-center">
          <Tag size={16} className="text-[#fc8019]" />
        </div>
        <div className="flex-1">
          {deliveryFee === 0 ? (
            <p className="text-sm font-semibold text-[#60b246]">🎉 You qualify for free delivery!</p>
          ) : (
            <p className="text-sm text-gray-600">
              Add items worth <span className="font-bold text-[#282c3f]">₹{300 - totalPrice}</span> more for free delivery
            </p>
          )}
        </div>
      </div>

      {/* Bill Details */}
      <div className="bg-white rounded-2xl shadow-sm mb-6 overflow-hidden">
        <div className="px-4 pt-4 pb-2 border-b border-gray-100">
          <h2 className="font-bold text-[#282c3f]">Bill Details</h2>
        </div>
        <div className="px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Item Total</span>
            <span className="font-semibold text-[#282c3f]">₹{totalPrice}</span>
          </div>
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Delivery Fee</span>
            {deliveryFee === 0 ? (
              <div className="flex items-center gap-2">
                <span className="line-through text-gray-400">₹30</span>
                <span className="font-semibold text-[#60b246]">FREE</span>
              </div>
            ) : (
              <span className="font-semibold text-[#282c3f]">₹{deliveryFee}</span>
            )}
          </div>
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Taxes & Charges (5%)</span>
            <span className="font-semibold text-[#282c3f]">₹{taxes}</span>
          </div>
          <div className="border-t border-dashed border-gray-200 pt-3 flex items-center justify-between">
            <span className="font-bold text-[#282c3f]">To Pay</span>
            <span className="font-black text-[#282c3f] text-lg">₹{grandTotal}</span>
          </div>
        </div>
      </div>

      {/* Place Order Button */}
      <button
        id="place-order-btn"
        className="w-full bg-[#fc8019] hover:bg-orange-600 text-white font-bold py-4 rounded-2xl text-lg transition-colors shadow-lg hover:shadow-xl active:scale-[0.98]"
        onClick={() => navigate('/checkout')}
      >
        Place Order • ₹{grandTotal}
      </button>

      <p className="text-center text-xs text-gray-400 mt-4">
        By placing your order, you agree to our Terms of Service
      </p>
    </div>
  );
};

export default Cart;
