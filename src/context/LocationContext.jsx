import { createContext, useContext, useState, useEffect } from 'react';

const LocationContext = createContext();

const DEFAULT_CITY = 'Bengaluru';

export const LocationProvider = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState(() => {
    return localStorage.getItem('swiggy_city') || DEFAULT_CITY;
  });
  const [cities, setCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);

  // Persist city selection
  useEffect(() => {
    localStorage.setItem('swiggy_city', selectedCity);
  }, [selectedCity]);

  // Fetch all cities from backend
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await fetch('/api/cities');
        const json = await res.json();
        if (json.success) {
          setCities(json.data);
        }
      } catch {
        // Fallback cities
        setCities(['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune']);
      } finally {
        setLoadingCities(false);
      }
    };
    fetchCities();
  }, []);

  return (
    <LocationContext.Provider value={{ selectedCity, setSelectedCity, cities, loadingCities }}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used inside LocationProvider');
  return ctx;
};
