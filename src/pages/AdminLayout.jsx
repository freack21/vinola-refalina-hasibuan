import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { checkSession, getToken } from '../lib/adminApi';

// Guards /admin: only renders the CMS when the stored session token is still valid.
const AdminLayout = () => {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      navigate('/admin/login', { replace: true });
      return;
    }
    checkSession()
      .then(() => setReady(true))
      .catch(() => navigate('/admin/login', { replace: true }));
  }, [navigate]);

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50">
        <Loader2 className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }
  return <Outlet />;
};

export default AdminLayout;
