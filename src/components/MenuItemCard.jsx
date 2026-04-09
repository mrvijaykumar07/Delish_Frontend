import { useCart } from '../context/CartContext';
import { Plus, Minus } from 'lucide-react';

const VegIcon = ({ isVeg }) => (
  <div className={`w-4 h-4 border-2 flex items-center justify-center flex-shrink-0 ${isVeg ? 'border-green-600' : 'border-red-600'}`}>
    <div className={`w-2 h-2 rounded-full ${isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
  </div>
);

const MenuItemCard = ({ item }) => {
  const { cart, addItem, removeItem } = useCart();
  const cartItem = cart.find(c => c.id === item.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  return (
    <div id={`item-${item.id}`} className="flex gap-4 py-4 border-b border-gray-100 last:border-0">
      {/* Left: Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <VegIcon isVeg={item.isVeg} />
          {item.bestseller && (
            <span className="text-xs font-semibold text-[#ea9b72] bg-orange-50 px-1.5 py-0.5 rounded">
              Bestseller
            </span>
          )}
        </div>
        <h4 className="font-semibold text-[#282c3f] text-sm">{item.name}</h4>
        <p className="text-sm font-bold text-[#282c3f] mt-1">₹{item.price}</p>
        {item.description && (
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.description}</p>
        )}
      </div>

      {/* Right: Image + Add btn */}
      <div className="flex flex-col items-center gap-2 flex-shrink-0 w-24">
        {item.image && (
          <div className="relative rounded-xl overflow-hidden w-24 h-20">
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
        {/* Add to Cart / Quantity Control */}
        {quantity === 0 ? (
          <button
            id={`add-item-${item.id}`}
            onClick={() => addItem(item)}
            className="w-full py-1.5 bg-white border-2 border-[#60b246] text-[#60b246] font-bold text-sm rounded-lg hover:bg-[#60b246] hover:text-white transition-all duration-200 active:scale-95"
          >
            ADD
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-[#60b246] rounded-lg overflow-hidden">
            <button
              id={`remove-item-${item.id}`}
              onClick={() => removeItem(item.id)}
              className="px-2 py-1.5 text-white hover:bg-green-700 transition-colors"
            >
              <Minus size={14} />
            </button>
            <span className="text-white font-bold text-sm min-w-[16px] text-center">{quantity}</span>
            <button
              onClick={() => addItem(item)}
              className="px-2 py-1.5 text-white hover:bg-green-700 transition-colors"
            >
              <Plus size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuItemCard;
