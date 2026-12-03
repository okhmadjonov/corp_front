import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "@/features/auth/ProtectedRoute";
import MainLayout from "@/layouts/MainLayout/MainLayout";
import HomePage from "@/pages/HomePage/HomePage";
import LoginPage from "@/pages/AuthPages/LoginPage";
import RegisterPage from "@/pages/AuthPages/RegisterPage";
import ProfilePage from "@/pages/ProfilePage/ProfilePage";
import ClothesListPage from "@/pages/ClothesListPage/ClothesListPage";
import PatternsListPage from "@/pages/PatternsListPage/PatternsListPage";
import ClothesDetailPage from "@/pages/ClothesDetailPage/ClothesDetailPage";
import PatternDetailPage from "@/pages/PatternDetailPage/PatternDetailPage";
import FavoritesPage from "@/pages/FavoritesPage/FavoritesPage";
import NotFoundPage, { ErrorPage } from "@/pages/NotFoundPage/NotFoundPage";

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        // sahifadagi kutilmagan xato sarlavha va menyuni "yiqitmaydi"
        errorElement: <ErrorPage />,
        children: [
          { path: "/", element: <HomePage /> },
          { path: "/login", element: <LoginPage /> },
          { path: "/register", element: <RegisterPage /> },
          { path: "/clothes", element: <ClothesListPage /> },
          { path: "/patterns", element: <PatternsListPage /> },
          // batafsil sahifalar hammaga ochiq; login faqat yuklab olish so'rovida so'raladi
          { path: "/clothes/:slug", element: <ClothesDetailPage /> },
          { path: "/patterns/:slug", element: <PatternDetailPage /> },
          {
            element: <ProtectedRoute />,
            children: [
              { path: "/profile", element: <ProfilePage /> },
              { path: "/favorites", element: <FavoritesPage /> },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
