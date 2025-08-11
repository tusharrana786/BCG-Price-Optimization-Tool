import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router';

const PublicLayout = () => {
  const navigate = useNavigate();
  const loggedIn = localStorage.getItem("isLoggedIn");
  useEffect(() => {
    if (loggedIn) {
      navigate("/services");
    }
  }, [navigate, loggedIn]);
  return (
    <div className="min-h-screen">
      <Outlet />
    </div>
  );
};

export default PublicLayout;