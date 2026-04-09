import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, Clock, Tag, ChevronDown, ChevronUp } from 'lucide-react';
import MenuItemCard from '../components/MenuItemCard';
import { useCart } from '../context/CartContext';

const FALLBACK_MENUS = {
  '1': {
    restaurantName: 'Burger King',
    restaurantRating: 4.2,
    deliveryTime: '25-30 min',
    offer: '60% OFF up to ₹120',
    categories: [
      { title: 'Recommended', items: [
        { id: 'bk1', name: 'Whopper', price: 179, description: 'Signature flame-grilled beef patty with fresh lettuce, tomatoes, onions and mayo.', isVeg: false, image: 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_1024/9c9c1488c2fadafb5748a31eaba4ab9a', bestseller: true },
        { id: 'bk2', name: 'Crispy Veg Burger', price: 70, description: 'Crispy potato patty with crunchy lettuce and our special sauce.', isVeg: true, image: 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_1024/b701bc6f3df80de79ae7a5e9cdfc25b9' },
        { id: 'bk3', name: 'Chicken Royale', price: 159, description: 'Crispy fried chicken fillet with creamy mayo and fresh lettuce.', isVeg: false, image: 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_1024/abe97810df804ba94d3e8e09bb7f2c8f' },
      ]},
      { title: 'Beverages', items: [
        { id: 'bk4', name: 'Pepsi Black', price: 60, description: 'Refreshing zero sugar cola.', isVeg: true, image: '' },
        { id: 'bk5', name: 'Sprite', price: 55, description: 'Cool and refreshing lemon-lime drink.', isVeg: true, image: '' },
      ]},
    ]
  },
  '2': {
    restaurantName: "Pizza Hut",
    restaurantRating: 3.9,
    deliveryTime: '30-40 min',
    offer: 'Buy 1 Get 1 on all Pizzas',
    categories: [
      { title: 'Pizzas', items: [
        { id: 'ph1', name: 'Margherita Pizza', price: 239, description: 'Classic pizza with rich tomato sauce and fresh mozzarella cheese.', isVeg: true, image: 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_1024/fa92a835a96860af866c9ffdbb4ffcd4', bestseller: true },
        { id: 'ph2', name: 'Pepperoni Feast', price: 349, description: 'Topped with generous pepperoni slices and extra cheese.', isVeg: false, image: 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_1024/9e8b91dbf80788ee5edacc8a757ec935' },
        { id: 'ph3', name: 'BBQ Chicken Pizza', price: 329, description: 'Smoky BBQ sauce, grilled chicken, onion, and capsicum.', isVeg: false, image: '' },
      ]},
      { title: 'Sides', items: [
        { id: 'ph4', name: 'Garlic Bread', price: 99, description: 'Toasted bread with garlic butter drizzle.', isVeg: true, image: '' },
      ]},
    ]
  },
  '3': {
    restaurantName: 'KFC',
    restaurantRating: 4.1,
    deliveryTime: '20-25 min',
    offer: '20% OFF on orders above ₹199',
    categories: [
      { title: 'Fried Chicken', items: [
        { id: 'kfc1', name: '2 Pc Chicken', price: 159, description: 'Two pieces of our classic crispy fried chicken.', isVeg: false, image: '', bestseller: true },
        { id: 'kfc2', name: '3 Pc Chicken Strips', price: 189, description: 'Crunchy chicken strips served with dip.', isVeg: false, image: '' },
      ]},
      { title: 'Burgers', items: [
        { id: 'kfc3', name: 'Zinger Burger', price: 179, description: 'Spicy crispy chicken fillet with pepper mayo sauce.', isVeg: false, image: '' },
      ]},
    ]
  },
};

const MenuCategorySection = ({ category }) => {
  const [open, setOpen] = useState(true);

  return (
    <div className="mb-2 bg-white rounded-xl overflow-hidden shadow-sm">
      <button
        className="w-full flex items-center justify-between px-4 py-4 text-left hover:bg-gray-50 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-[#282c3f] text-base">{category.title}</h3>
          <span className="text-gray-400 text-sm font-medium">({category.items.length})</span>
        </div>
        {open ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
      </button>
      {open && (
        <div className="px-4 pb-2">
          {category.items.map(item => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};

const RestaurantMenu = () => {
  const { id } = useParams();
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { totalItems, totalPrice, cart } = useCart();

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchMenu = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/menu/${id}`);
        const json = await res.json();

        if (json.success && json.data && json.data.length > 0) {
          // Fetch restaurant info too
          const rRes = await fetch('/api/restaurants');
          const rJson = await rRes.json();
          const restaurant = rJson.data?.find(r => r.id === id) || {};

          setMenuData({
            restaurantName: restaurant.name || 'Restaurant',
            restaurantRating: restaurant.rating || 4.0,
            deliveryTime: restaurant.deliveryTime || '30-40 min',
            offer: '₹125 OFF on orders above ₹249',
            categories: json.data,
          });
        } else {
          // Use fallback
          const fallback = FALLBACK_MENUS[id];
          if (fallback) {
            setMenuData(fallback);
          } else {
            setError('Menu not found');
          }
        }
      } catch {
        const fallback = FALLBACK_MENUS[id];
        if (fallback) {
          setMenuData(fallback);
        } else {
          setError('Could not load menu');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [id]);

  if (loading) {
    return (
      <div className="content-container py-6">
        <div className="skeleton h-52 w-full rounded-2xl mb-4" />
        <div className="skeleton h-8 w-1/2 mb-2" />
        <div className="skeleton h-4 w-1/3 mb-6" />
        {[1,2,3].map(i => (
          <div key={i} className="mb-3 bg-white rounded-xl p-4 shadow-sm">
            <div className="skeleton h-5 w-1/4 mb-3" />
            <div className="flex gap-4 py-4">
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-3 w-full" />
              </div>
              <div className="skeleton h-20 w-24 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="content-container py-20 flex flex-col items-center text-center">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-xl font-bold text-[#282c3f] mb-2">{error}</h2>
        <Link to="/" className="mt-4 px-6 py-3 bg-[#fc8019] text-white font-semibold rounded-xl hover:bg-orange-600 transition-colors">
          Go Back Home
        </Link>
      </div>
    );
  }

  return (
    <div className="content-container pb-32">
      {/* Restaurant Header */}
      <div className="sticky top-[70px] bg-white z-30 -mx-6 px-6 pt-4 pb-3 border-b border-gray-100 shadow-sm mb-4">
        <div className="flex items-center gap-3 mb-3">
          <Link to="/" id="back-btn" className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <ArrowLeft size={20} className="text-[#282c3f]" />
          </Link>
          <div>
            <h1 className="font-black text-[#282c3f] text-xl">{menuData.restaurantName}</h1>
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <Star size={13} className="fill-[#48c479] text-[#48c479]" />
                <span className="font-bold text-[#282c3f]">{menuData.restaurantRating}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Clock size={13} className="text-[#fc8019]" />
                <span>{menuData.deliveryTime}</span>
              </div>
            </div>
          </div>
        </div>
        {menuData.offer && (
          <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 text-[#fc8019] text-xs font-bold px-3 py-2 rounded-lg">
            <Tag size={14} />
            {menuData.offer}
          </div>
        )}
      </div>

      {/* Menu Categories */}
      <div className="space-y-2">
        {menuData.categories.map(category => (
          <MenuCategorySection key={category.title} category={category} />
        ))}
      </div>

      {/* Floating Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4">
          <Link
            to="/cart"
            id="view-cart-btn"
            className="flex items-center justify-between w-full max-w-3xl mx-auto bg-[#60b246] text-white px-5 py-4 rounded-2xl shadow-2xl hover:bg-green-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="bg-green-700 px-2 py-1 rounded-lg text-sm font-bold">
                {totalItems} item{totalItems > 1 ? 's' : ''}
              </div>
              <span className="font-semibold">View Cart</span>
            </div>
            <div className="flex items-center gap-1 font-bold">
              <span>₹{totalPrice}</span>
              <ChevronDown size={18} className="rotate-[-90deg]" />
            </div>
          </Link>
        </div>
      )}
    </div>
  );
};

export default RestaurantMenu;
