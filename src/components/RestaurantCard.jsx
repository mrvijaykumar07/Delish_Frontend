import { Link } from 'react-router-dom';
import { Star, Clock, Bike } from 'lucide-react';

const RestaurantCard = ({ restaurant }) => {
  const { id, name, image, rating, cuisines, deliveryTime } = restaurant;

  return (
    <Link
      to={`/restaurant/${id}`}
      id={`restaurant-card-${id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative overflow-hidden h-48">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = `https://placehold.co/400x300/fc8019/ffffff?text=${encodeURIComponent(name)}`;
          }}
        />
        {/* Rating Badge */}
        <div className="absolute bottom-3 left-3 bg-white px-2 py-1 rounded-lg flex items-center gap-1 shadow-md">
          <Star size={12} className="text-[#48c479] fill-[#48c479]" />
          <span className="text-xs font-bold text-[#282c3f]">{rating}</span>
        </div>
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="font-bold text-[#282c3f] text-base mb-1 truncate">{name}</h3>
        <p className="text-gray-500 text-sm mb-2 truncate">{cuisines.join(', ')}</p>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "14px",
            color: "#6b7280",
            whiteSpace: "nowrap"
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
          >
            <Clock size={13} style={{ color: "#fc8019" }} />
            <span style={{ fontWeight: "500" }}>{deliveryTime}</span>
          </div>

          <span
            style={{
              width: "4px",
              height: "4px",
              borderRadius: "50%",
              background: "#d1d5db"
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
          >
            <Bike size={13} style={{ color: "#fc8019" }} />
            <span
              style={{
                color: "#fc8019",
                fontWeight: "600",
                fontSize: "12px"
              }}
            >
              Free delivery
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
