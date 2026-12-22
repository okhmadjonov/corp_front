import { createBrowserRouter } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout/MainLayout";
import AuthPage from "@/pages/Auth/AuthPage";
import CartPage from "@/pages/Cart/CartPage";
import CatalogPage from "@/pages/Catalog/CatalogPage";
import FavoritesPage from "@/pages/Favorites/FavoritesPage";
import HomePage from "@/pages/Home/HomePage";
import NotFoundPage, { ErrorPage } from "@/pages/NotFound/NotFoundPage";
import ProductPage from "@/pages/Product/ProductPage";
import ProfilePage from "@/pages/Profile/ProfilePage";

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          { path: "/", element: <HomePage /> },
          { path: "/catalog", element: <CatalogPage /> },
          { path: "/p/:slug", element: <ProductPage /> },
          { path: "/cart", element: <CartPage /> },
          { path: "/favorites", element: <FavoritesPage /> },
          { path: "/login", element: <AuthPage key="login" mode="login" /> },
          { path: "/register", element: <AuthPage key="register" mode="register" /> },
          { path: "/profile", element: <ProfilePage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
