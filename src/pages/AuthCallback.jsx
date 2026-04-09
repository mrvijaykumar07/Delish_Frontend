import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap } from 'lucide-react';

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      login(token);
      navigate('/', { replace: true });
    } else {
      navigate('/?auth=failed', { replace: true });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-4">
      <div className="w-14 h-14 bg-[#fc8019] rounded-2xl flex items-center justify-center animate-pulse">
        <Zap size={28} className="text-white fill-white" />
      </div>
      <p className="text-[#282c3f] font-semibold text-lg">Signing you in...</p>
    </div>
  );
};

export default AuthCallback;
