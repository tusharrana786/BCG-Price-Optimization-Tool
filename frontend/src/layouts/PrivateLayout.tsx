import { Outlet, useLocation, useNavigate } from "react-router";
import Navbar2 from "../components/ui/navbar2";
import { useEffect } from "react";

const PrivateLayout = () => {
  const location = useLocation();
  const loggedIn = localStorage.getItem("isLoggedIn");
  const navigate = useNavigate()
  useEffect(() => {
    if (!loggedIn) {
      navigate("/");
    }
  }, [navigate, loggedIn]);
  return (
    <div className="min-h-screen">
      {!location.pathname.includes("services") && <Navbar2 />}
      <Outlet />
    </div>
  );
};

export default PrivateLayout;
