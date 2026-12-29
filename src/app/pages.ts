import { lazy } from "react";

// Sahifalar alohida bo'laklarda: birinchi ochilishda faqat kerakli sahifa kodi yuklanadi
export const HomePage = lazy(() => import("@/pages/Home/HomePage"));
export const CatalogPage = lazy(() => import("@/pages/Catalog/CatalogPage"));
export const ProductPage = lazy(() => import("@/pages/Product/ProductPage"));
export const CartPage = lazy(() => import("@/pages/Cart/CartPage"));
export const FavoritesPage = lazy(() => import("@/pages/Favorites/FavoritesPage"));
export const AuthPage = lazy(() => import("@/pages/Auth/AuthPage"));
export const ProfilePage = lazy(() => import("@/pages/Profile/ProfilePage"));
export const HelpPage = lazy(() => import("@/pages/Help/HelpPage"));
export const CollectionPage = lazy(() => import("@/pages/Collection/CollectionPage"));
