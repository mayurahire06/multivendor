import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CategoryProvider } from './context/CategoryContext';
import { ProductProvider } from './context/ProductContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './utils/ProtectedRoute';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// User Pages
import Home from './pages/user/Home';
import ProductDetails from './pages/user/ProductDetails';
import Cart from './pages/user/Cart';
import Checkout from './pages/user/Checkout';
import Orders from './pages/user/Orders';

// Vendor Pages
import VendorDashboard from './pages/vendor/VendorDashboard';
import VendorProduct from './pages/vendor/VendorProduct';
import VendorOrders from './pages/vendor/VendorOrders';
import VendorEarnings from './pages/vendor/VendorEarnings';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';

const Placeholder = ({ title }) => (
  <div className="p-8 text-center text-2xl font-bold mt-20">{title} - In Progress</div>
);

// Layout wrapper for vendor/admin sidebar routes
const SidebarLayout = ({ role }) => (
  <div className="flex flex-1">
    <Sidebar role={role} />
    <div className="flex-1 overflow-auto p-4 md:p-8">
      <Outlet />
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ProductProvider>
            <CategoryProvider>
              <div className="min-h-screen bg-background text-foreground flex flex-col">
            <Navbar />
          <main className="flex-1 flex flex-col">
            <Routes>

              {/* ── Public Routes ── */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* ── User Routes (must be logged in) ── */}
              <Route path="/" element={<Home />} />
              <Route path="/product/:id" element={<ProductDetails />} />

              <Route path="/cart" element={
                <ProtectedRoute allowedRoles={['customer', 'vendor', 'admin']}>
                  <Cart />
                </ProtectedRoute>
              } />
              <Route path="/checkout" element={
                <ProtectedRoute allowedRoles={['customer', 'vendor', 'admin']}>
                  <Checkout />
                </ProtectedRoute>
              } />
              <Route path="/orders" element={
                <ProtectedRoute allowedRoles={['customer', 'vendor', 'admin']}>
                  <Orders />
                </ProtectedRoute>
              } />

              {/* ── Vendor Routes (vendor only) ── */}
              <Route path="/vendor" element={
                <ProtectedRoute allowedRoles={['vendor']}>
                  <SidebarLayout role="vendor" />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/vendor/dashboard" replace />} />
                <Route path="dashboard" element={<VendorDashboard />} />
                <Route path="products" element={<VendorProduct />} />
                <Route path="orders" element={<VendorOrders />} />
                <Route path="earnings" element={<VendorEarnings />} />
              </Route>

              {/* ── Admin Routes (admin only) ── */}
              <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <SidebarLayout role="admin" />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="vendors" element={<Placeholder title="Manage Vendors" />} />
                <Route path="users" element={<Placeholder title="Manage Users" />} />
                <Route path="orders" element={<AdminOrders />} />
              </Route>

              <Route path="*" element={<div className="text-center p-20 text-3xl font-bold">404 - Not Found</div>} />
            </Routes>
          </main>
        </div>
            </CategoryProvider>
          </ProductProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
