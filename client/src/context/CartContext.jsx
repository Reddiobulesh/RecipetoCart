import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import { CartContext } from "./cart-context";
import { useAuth } from "./useAuth";

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [subtotal, setSubtotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token || !user) {
      setItems([]);
      setTotalItems(0);
      setSubtotal(0);
      return;
    }

    try {
      setLoading(true);
      const response = await api.get("/cart");
      const cartData = response.data.cart || response.data;
      const cartItems = cartData.items || [];
      setItems(cartItems);
      const count =
        response.data.totalItems ??
        cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
      setTotalItems(count);
      setSubtotal(response.data.subtotal || 0);
    } catch {
      setItems([]);
      setTotalItems(0);
      setSubtotal(0);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        loading,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
