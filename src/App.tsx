import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { RecipesPage } from './pages/RecipesPage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { RecipeFormPage } from './pages/RecipeFormPage';
import { CookbookPage } from './pages/CookbookPage';
import { StatesIndexPage } from './pages/StatesIndexPage';
import { StateDetailPage } from './pages/StateDetailPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { GroceryListsPage } from './pages/GroceryListsPage';
import { KitchenToolsPage } from './pages/KitchenToolsPage';
import { AuthPage } from './pages/AuthPage';
import { ProfilePage } from './pages/ProfilePage';
import { ModerationPage } from './pages/ModerationPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/recipes" element={<RecipesPage />} />
                <Route path="/recipes/new" element={<RecipeFormPage />} />
                <Route path="/recipes/:id" element={<RecipeDetailPage />} />
                <Route path="/recipes/:id/edit" element={<RecipeFormPage />} />
                <Route path="/cookbook" element={<CookbookPage />} />
                <Route path="/states" element={<StatesIndexPage />} />
                <Route path="/states/:stateSlug" element={<StateDetailPage />} />
                <Route path="/meal-planner" element={<MealPlannerPage />} />
                <Route path="/grocery-lists" element={<GroceryListsPage />} />
                <Route path="/tools" element={<KitchenToolsPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/moderation" element={<ModerationPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
