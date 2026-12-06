import { Route, Routes } from "react-router-dom";
import MainLayout from "./mainlayout/MainLayout";
import HomePage from "./mainlayout/home/page";
import ProductsPage from "./mainlayout/products/page";
import ProductDetailsPage from "./mainlayout/product-details/page";
import CartPage from "./mainlayout/cart/page";
import CheckoutPage from "./mainlayout/checkout/page";
import NotFoundPage from "./mainlayout/not-found/page";
import AuthLayout from "./authlayout/AuthLayout";
import LoginPage from "./authlayout/login/page";
import SignUpPage from "./authlayout/signup/page";
import ForgotPasswordPage from "./authlayout/forgot-password/page";
import DashboardLayout from "./dashboardlayout/DashboardLayout";
import DashboardPage from "./dashboardlayout/dashboard/page";
import ManageProductsPage from "./dashboardlayout/products/page";
import OrdersPage from "./dashboardlayout/orders/page";
import ProfilePage from "./dashboardlayout/profile/page";

export default function MainRoutes() {
  return (
    <Routes>
      {/* main layout */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:id" element={<ProductDetailsPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* auth layout */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* dashboard layout */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="products" element={<ManageProductsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}
