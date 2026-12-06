import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./mainlayout/MainLayout";
import AuthLayout from "./authlayout/AuthLayout";
import DashboardLayout from "./dashboardlayout/DashboardLayout";

const HomePage = lazy(() => import("./mainlayout/home/page"));
const ProductsPage = lazy(() => import("./mainlayout/products/page"));
const ProductDetailsPage = lazy(
  () => import("./mainlayout/product-details/page"),
);
const CartPage = lazy(() => import("./mainlayout/cart/page"));
const CheckoutPage = lazy(() => import("./mainlayout/checkout/page"));
const NotFoundPage = lazy(() => import("./mainlayout/not-found/page"));

const LoginPage = lazy(() => import("./authlayout/login/page"));
const SignUpPage = lazy(() => import("./authlayout/signup/page"));
const ForgotPasswordPage = lazy(
  () => import("./authlayout/forgot-password/page"),
);

const DashboardPage = lazy(() => import("./dashboardlayout/dashboard/page"));
const ManageProductsPage = lazy(
  () => import("./dashboardlayout/products/page"),
);
const OrdersPage = lazy(() => import("./dashboardlayout/orders/page"));
const ProfilePage = lazy(() => import("./dashboardlayout/profile/page"));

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
