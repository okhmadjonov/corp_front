import { createBrowserRouter } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout/MainLayout";
import NotFoundPage, { ErrorPage } from "@/pages/NotFound/NotFoundPage";
import { AuthPage, CartPage, CatalogPage, CollectionPage, FavoritesPage, HelpPage, HomePage, ProductPage, ProfilePage } from "./pages";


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
          { path: "/collections/:slug", element: <CollectionPage /> },
          { path: "/collections", element: <CollectionPage /> },
          { path: "/help/:page", element: <HelpPage /> },
          { path: "/help", element: <HelpPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
