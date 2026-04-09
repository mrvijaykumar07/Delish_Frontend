import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Star, X, Zap, MapPin } from 'lucide-react';
import RestaurantCard from '../components/RestaurantCard';
import RestaurantCardSkeleton from '../components/RestaurantCardSkeleton';
import { useLocation } from '../context/LocationContext';

const FILTERS = ['All', '4.0+ Rating', 'Fast Delivery', 'Popular'];
const CUISINE_ICONS = ['🍕', '🍔', '🌮', '🍣', '🍛', '🥗', '🍜', '🍩'];
const CUISINE_NAMES = ['Pizza', 'Burgers', 'Tacos', 'Sushi', 'Biryani', 'Healthy', 'Noodles', 'Desserts'];

// Fallback per city
const CITY_FALLBACK = {
  'Bengaluru': [
    { id: 'blr-1', name: 'Burger King', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=660&h=400&fit=crop', rating: 4.2, cuisines: ['Burgers', 'American'], deliveryTime: '25-30 min', city: 'Bengaluru' },
    { id: 'blr-2', name: 'Pizza Hut', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=660&h=400&fit=crop', rating: 3.9, cuisines: ['Pizzas', 'Italian'], deliveryTime: '30-40 min', city: 'Bengaluru' },
    { id: 'blr-3', name: 'Behrouz Biryani', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=660&h=400&fit=crop', rating: 4.4, cuisines: ['Biryani', 'Mughlai'], deliveryTime: '35-45 min', city: 'Bengaluru' },
    { id: 'blr-4', name: 'KFC', image: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=660&h=400&fit=crop', rating: 4.1, cuisines: ['Fried Chicken', 'Fast Food'], deliveryTime: '20-25 min', city: 'Bengaluru' },
    { id: 'blr-5', name: 'Subway', image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=660&h=400&fit=crop', rating: 4.3, cuisines: ['Sandwiches', 'Healthy'], deliveryTime: '15-20 min', city: 'Bengaluru' },
    { id: 'blr-6', name: 'Barbeque Nation', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=660&h=400&fit=crop', rating: 4.5, cuisines: ['BBQ', 'North Indian'], deliveryTime: '40-50 min', city: 'Bengaluru' },
    { id: 'blr-7', name: "Wow! Momo", image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=660&h=400&fit=crop', rating: 4.1, cuisines: ['Momos', 'Chinese'], deliveryTime: '20-30 min', city: 'Bengaluru' },
    { id: 'blr-8', name: 'The Good Bowl', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=660&h=400&fit=crop', rating: 4.2, cuisines: ['Biryani', 'Healthy'], deliveryTime: '25-35 min', city: 'Bengaluru' },
  ],
  'Mumbai': [
    { id: 'mum-1', name: "McDonald's", image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=660&h=400&fit=crop', rating: 4.2, cuisines: ['Burgers', 'Fast Food'], deliveryTime: '20-30 min', city: 'Mumbai' },
    { id: 'mum-2', name: "Domino's Pizza", image: 'https://images.unsplash.com/photo-1555072956-7758afb20e8f?w=660&h=400&fit=crop', rating: 4.0, cuisines: ['Pizzas', 'Italian'], deliveryTime: '25-35 min', city: 'Mumbai' },
    { id: 'mum-3', name: 'Faasos', image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=660&h=400&fit=crop', rating: 3.8, cuisines: ['Wraps', 'North Indian'], deliveryTime: '30-35 min', city: 'Mumbai' },
    { id: 'mum-4', name: 'Paradise Biryani', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=660&h=400&fit=crop', rating: 4.3, cuisines: ['Biryani', 'Kebabs'], deliveryTime: '30-40 min', city: 'Mumbai' },
    { id: 'mum-5', name: "Leon's Burgers & Wings", image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=660&h=400&fit=crop', rating: 4.1, cuisines: ['Burgers', 'Wings'], deliveryTime: '25-35 min', city: 'Mumbai' },
    { id: 'mum-6', name: "Haldiram's", image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=660&h=400&fit=crop', rating: 4.0, cuisines: ['Snacks', 'Sweets'], deliveryTime: '25-35 min', city: 'Mumbai' },
    { id: 'mum-7', name: 'Barbeque Nation', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=660&h=400&fit=crop', rating: 4.6, cuisines: ['BBQ', 'Continental'], deliveryTime: '40-50 min', city: 'Mumbai' },
    { id: 'mum-8', name: 'Burger King', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=660&h=400&fit=crop', rating: 4.0, cuisines: ['Burgers', 'Fast Food'], deliveryTime: '25-30 min', city: 'Mumbai' },
  ],
};

const Home = () => {
  const { selectedCity, setSelectedCity } = useLocation();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const q = searchParams.get('search') || '';
    setSearchQuery(q);
  }, [searchParams]);

  // Re-fetch whenever city changes
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        setRestaurants([]);
        const res = await fetch(`/api/restaurants?city=${encodeURIComponent(selectedCity)}`);
        const json = await res.json();
        if (json.success && json.data.length > 0) {
          setRestaurants(json.data);
        } else {
          // Use city-specific fallback or generic
          setRestaurants(CITY_FALLBACK[selectedCity] || CITY_FALLBACK['Bengaluru']);
        }
      } catch {
        setRestaurants(CITY_FALLBACK[selectedCity] || CITY_FALLBACK['Bengaluru']);
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, [selectedCity]);

  const filteredRestaurants = restaurants.filter(r => {
    const matchesSearch = !searchQuery ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cuisines.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = activeFilter === 'All' ||
      (activeFilter === '4.0+ Rating' && r.rating >= 4.0) ||
      (activeFilter === 'Fast Delivery' && parseInt(r.deliveryTime) <= 25);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="content-container py-6">

      {/* Hero Banner */}
      <div className="relative bg-gradient-to-r from-[#fc8019] to-[#ff6b35] rounded-2xl p-6 mb-8 overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <MapPin size={18} className="text-orange-100" />
            <span className="text-orange-100 text-sm font-semibold">{selectedCity}</span>
          </div>
          <h1 className="text-white font-black text-3xl md:text-4xl mb-2 leading-tight">
            Hungry? We've got you 🍔
          </h1>
          <p className="text-orange-100 text-sm md:text-base mb-4">
            Order from your favourite restaurants in {selectedCity}
          </p>
          <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-3 max-w-sm shadow-lg">
            <Search size={18} className="text-gray-400 flex-shrink-0" />
            <input
              id="home-search"
              type="text"
              placeholder="Search restaurants, cuisines..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="flex-1 text-sm text-gray-800 outline-none bg-transparent placeholder-gray-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')}>
                <X size={16} className="text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>
        </div>
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute -right-4 bottom-0 w-24 h-24 bg-white/10 rounded-full" />
        <div className="absolute right-24 -bottom-6 w-32 h-32 bg-white/10 rounded-full" />
      </div>

      {/* Cuisine Category Pills */}
      <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 mb-6">
        {CUISINE_NAMES.map((cuisine, idx) => (
          <button
            key={cuisine}
            onClick={() => setSearchQuery(cuisine === searchQuery ? '' : cuisine)}
            className="flex flex-col items-center gap-1.5 flex-shrink-0 group"
          >
            <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-colors duration-200 ${
              searchQuery === cuisine ? 'bg-[#fc8019]' : 'bg-orange-50 group-hover:bg-[#fc8019]'
            }`}>
              {CUISINE_ICONS[idx]}
            </div>
            <span className={`text-xs font-semibold transition-colors ${
              searchQuery === cuisine ? 'text-[#fc8019]' : 'text-gray-600 group-hover:text-[#fc8019]'
            }`}>{cuisine}</span>
          </button>
        ))}
      </div>

      <div className="border-t-4 border-gray-200 my-6" />

      {/* Filter Chips */}
      <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide mb-6">
        <div className="flex items-center gap-1.5 flex-shrink-0 text-sm font-semibold text-gray-600">
          <SlidersHorizontal size={16} />
          <span>Filter</span>
        </div>
        <div className="w-px h-5 bg-gray-300 flex-shrink-0" />
        {FILTERS.map(f => (
          <button
            key={f}
            id={`filter-${f.replace(/\s/g, '-').toLowerCase()}`}
            onClick={() => setActiveFilter(f === activeFilter ? 'All' : f)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${
              activeFilter === f
                ? 'bg-[#282c3f] text-white border-[#282c3f]'
                : 'bg-white text-[#282c3f] border-gray-300 hover:border-gray-400'
            }`}
          >
            {f === '4.0+ Rating' && <Star size={12} className="inline mr-1" />}
            {f === 'Fast Delivery' && <Zap size={12} className="inline mr-1" />}
            {f}
          </button>
        ))}
      </div>

      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-black text-[#282c3f]">
            {searchQuery ? `Results for "${searchQuery}"` : `Restaurants in ${selectedCity}`}
            {!loading && (
              <span className="ml-2 text-gray-400 font-normal text-base">
                ({filteredRestaurants.length})
              </span>
            )}
          </h2>
          {!loading && !searchQuery && (
            <p className="text-sm text-gray-500 mt-0.5">
              Showing {filteredRestaurants.length} restaurants delivering to {selectedCity}
            </p>
          )}
        </div>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="flex items-center gap-1 text-sm text-[#fc8019] font-semibold hover:underline"
          >
            Clear <X size={14} />
          </button>
        )}
      </div>

      {/* Restaurant Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <RestaurantCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredRestaurants.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredRestaurants.map((r, i) => (
            <div key={r.id} className="fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
              <RestaurantCard restaurant={r} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-7xl mb-4">🍽️</div>
          <h3 className="text-xl font-bold text-[#282c3f] mb-2">No restaurants found in {selectedCity}</h3>
          <p className="text-gray-500 mb-6">Try a different search, remove filters, or switch your city</p>
          <button
            onClick={() => { setSearchQuery(''); setActiveFilter('All'); }}
            className="px-6 py-3 bg-[#fc8019] text-white font-semibold rounded-xl hover:bg-orange-600 transition-colors"
          >
            Show All Restaurants
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
