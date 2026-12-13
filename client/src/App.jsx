import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/useAuth";
import AdminLayout from "./layouts/AdminLayout";
import CustomerLayout from "./layouts/CustomerLayout";
import RestaurantLayout from "./layouts/RestaurantLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminProducts from "./pages/admin/AdminProducts";
import Categories from "./pages/admin/Categories";
import Customers from "./pages/admin/Customers";
import Deliveries from "./pages/admin/Deliveries";
import Inventory from "./pages/admin/Inventory";
import AdminRestaurants from "./pages/admin/AdminRestaurants";
import AdminShops from "./pages/admin/AdminShops";
import About from "./pages/customer/About";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import ForgotPassword from "./pages/customer/ForgotPassword";
import GenerateRecipe from "./pages/customer/GenerateRecipe";
import Home from "./pages/customer/Home";
import IngredientMatching from "./pages/customer/IngredientMatching";
import Login from "./pages/customer/Login";
import MyOrders from "./pages/customer/MyOrders";
import OrderDetails from "./pages/customer/OrderDetails";
import ProductDetails from "./pages/customer/ProductDetails";
import Products from "./pages/customer/Products";
import Profile from "./pages/customer/Profile";
import RecipeDetails from "./pages/customer/RecipeDetails";
import Recipes from "./pages/customer/Recipes";
import Register from "./pages/customer/Register";
import RestaurantRegister from "./pages/restaurant/RestaurantRegister";
import RestaurantLogin from "./pages/restaurant/RestaurantLogin";
import RestaurantDashboard from "./pages/restaurant/RestaurantDashboard";
import RestaurantMenu from "./pages/restaurant/RestaurantMenu";
import RestaurantOrders from "./pages/restaurant/RestaurantOrders";
import RestaurantProfile from "./pages/restaurant/RestaurantProfile";
import ShopLayout from "./layouts/ShopLayout";
import ShopRegister from "./pages/shop/ShopRegister";
import ShopLogin from "./pages/shop/ShopLogin";
import ShopDashboard from "./pages/shop/ShopDashboard";
import ShopProducts from "./pages/shop/ShopProducts";
import ShopCategories from "./pages/shop/ShopCategories";
import ShopOrders from "./pages/shop/ShopOrders";
import ShopProfile from "./pages/shop/ShopProfile";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <div className="route-loader">
        <div className="spinner-ring" />
        <p>Preparing your kitchen...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Restaurant protected route — checks localStorage (restaurant uses its own auth flow)
const RestaurantProtectedRoute = ({ children }) => {
  const userStr = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  if (!token || !userStr) return <Navigate to="/restaurant/login" replace />;
  const user = JSON.parse(userStr);
  if (user.role !== "restaurant" && user.role !== "admin") return <Navigate to="/restaurant/login" replace />;
  return children;
};

// Shop protected route — checks localStorage (shop uses its own auth flow)
const ShopProtectedRoute = ({ children }) => {
  const userStr = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  if (!token || !userStr) return <Navigate to="/shop/login" replace />;
  const user = JSON.parse(userStr);
  if (user.role !== "shop" && user.role !== "admin") return <Navigate to="/shop/login" replace />;
  return children;
};

function App() {
  return (
    <Routes>
      {/* CUSTOMER PAGES WITH GLOBAL ATTRACTIVE FOOTER */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/about" element={<About />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recipes"
          element={
            <ProtectedRoute>
              <Recipes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recipes/generate"
          element={
            <ProtectedRoute>
              <GenerateRecipe />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recipes/:id"
          element={
            <ProtectedRoute>
              <RecipeDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ingredient-matching"
          element={
            <ProtectedRoute>
              <IngredientMatching />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* AUTH PAGES (NO GLOBAL FOOTER) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* RESTAURANT AUTH PAGES */}
      <Route path="/restaurant/login" element={<RestaurantLogin />} />
      <Route path="/restaurant/register" element={<RestaurantRegister />} />

      {/* RESTAURANT DASHBOARD PAGES */}
      <Route
        path="/restaurant"
        element={
          <RestaurantProtectedRoute>
            <RestaurantLayout />
          </RestaurantProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<RestaurantDashboard />} />
        <Route path="menu" element={<RestaurantMenu />} />
        <Route path="orders" element={<RestaurantOrders />} />
        <Route path="profile" element={<RestaurantProfile />} />
      </Route>

      {/* GROCERY SHOP AUTH PAGES */}
      <Route path="/shop/login" element={<ShopLogin />} />
      <Route path="/shop/register" element={<ShopRegister />} />

      {/* GROCERY SHOP DASHBOARD PAGES */}
      <Route
        path="/shop"
        element={
          <ShopProtectedRoute>
            <ShopLayout />
          </ShopProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ShopDashboard />} />
        <Route path="products" element={<ShopProducts />} />
        <Route path="categories" element={<ShopCategories />} />
        <Route path="orders" element={<ShopOrders />} />
        <Route path="profile" element={<ShopProfile />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="categories" element={<Categories />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="deliveries" element={<Deliveries />} />
        <Route path="restaurants" element={<AdminRestaurants />} />
        <Route path="shops" element={<AdminShops />} />
        <Route path="customers" element={<Customers />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
