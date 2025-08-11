import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router';
import PublicLayout from './layouts/PublicLayout';
import PrivateLayout from './layouts/PrivateLayout';
import { AuthLayout } from './components/auth/AuthLayout';
import { SignupForm } from './components/auth/SignupForm';
import { LoginForm } from './components/auth/LoginForm';
import { VerifyScreen } from './components/auth/VerifyLayout';
import ServiceSelection from './pages/ServiceSelection';
import ManageProducts from './pages/ManageProducts';
import { Toaster } from "sonner";
import PriceOptimization from './pages/PriceOptimization';

const App = () => {

  return (
    <>
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}> 
          <Route path="/" element={<AuthLayout title="Welcome Back" subtitle="Sign in to your account to continue"><LoginForm /></AuthLayout>} />
          <Route path="/signup" element={<AuthLayout title="Create Account"><SignupForm /></AuthLayout>} />
          <Route path="/verify-user" element={<AuthLayout title="User Verification"><VerifyScreen /></AuthLayout>} />
        </Route>

        {/* Private Routes */}
        <Route
          element={
              <PrivateLayout />
          }
        >
          <Route path="/services" element={<ServiceSelection />} />
          <Route path="/manage-products" element={<ManageProducts />} />
          <Route path='/price-optimization' element={<PriceOptimization />}/>
        </Route>

        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
    <Toaster />
    </>
  );
};

export default App;