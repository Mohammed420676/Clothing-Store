// client/src/router/index.jsx
import React from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import Home from '../pages/Home';
import Category from '../pages/Category';
import ProductSingle from '../pages/ProductSingle';
import ContactUs from '../pages/ContactUs';
import AboutUs from '../pages/AboutUs';
import DeliveryInfo from '../pages/DeliveryInfo';
import OrderConfirmation from '../pages/OrderConfirmation';
import NotFound from '../pages/NotFound';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartSidebar from '../components/CartSidebar';
import OrderSuccess from '../pages/OrderSuccess';
import AdminRoute from './AdminRoutes';
import AdminLayout from '../components/admin/AdminLayout';
import AuthPage from '../pages/AuthPage';
import ProtectedRoute from './ProtectedRoute';
import Orders from '../pages/admin/Orders';
import AdminProducts from '../pages/admin/Products';
import Categories from '../pages/admin/Categories';
import Customers from '../pages/admin/Customers';
import CustomerProfile from '../pages/Profile';

function StoreLayout() {
  const { pathname } = useLocation();
  const hideChrome = pathname === '/auth';

  return (
    <>
      {!hideChrome && <Header />}
      <CartSidebar />
      <Outlet />
      {!hideChrome && <Footer />}
    </>
  );
}

const AppRouter = () => (
  <Routes>
    <Route element={<StoreLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/category/:categorySlug" element={<Category />} />
      <Route path="/product/:productId" element={<ProductSingle />} />
      <Route path="/contact" element={<ContactUs />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/delivery-info" element={<DeliveryInfo />} />
      <Route path="/order-confirmation/:orderId?" element={<OrderConfirmation />} />
      <Route path="/order-success" element={<OrderSuccess />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/login" element={<Navigate to="/auth" replace />} />
      <Route path="/profile" element={<ProtectedRoute component={CustomerProfile} />} />
      <Route path="*" element={<NotFound />} />
    </Route>

    <Route path="/admin/*" element={<AdminRoute />}>
      <Route index element={<Navigate to="orders" replace />} />
      <Route element={<AdminLayout />}>
        <Route path="orders" element={<Orders />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="categories" element={<Categories />} />
        <Route path="customers" element={<Customers />} />
      </Route>
    </Route>
  </Routes>
);

export default AppRouter;
