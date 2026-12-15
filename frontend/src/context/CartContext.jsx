import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

const DELIVERY_FEE = 40;
const TAX_RATE = 0.05;

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('cf_cart');
      return saved ? JSON.parse(saved) : { restaurant: null, items: [] };
    } catch {
      return { restaurant: null, items: [] };
    }
  });

  useEffect(() => {
    localStorage.setItem('cf_cart', JSON.stringify(cart));
  }, [cart]);

  function addItem(restaurant, foodItem) {
    setCart((prev) => {
      const sameRestaurant = !prev.restaurant || prev.restaurant.id === restaurant.id;
      const baseItems = sameRestaurant ? prev.items : [];
      const existingIdx = baseItems.findIndex((i) => i.id === foodItem.id);

      let nextItems;
      if (existingIdx >= 0) {
        nextItems = baseItems.map((item, idx) =>
          idx === existingIdx ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        nextItems = [
          ...baseItems,
          {
            id: foodItem.id,
            name: foodItem.name,
            price: Number(foodItem.price),
            image_url: foodItem.image_url,
            is_vegetarian: foodItem.is_vegetarian,
            quantity: 1,
          },
        ];
      }

      return {
        restaurant: { id: restaurant.id, name: restaurant.name },
        items: nextItems,
      };
    });
  }

  function updateQuantity(itemId, delta) {
    setCart((prev) => {
      const nextItems = prev.items
        .map((item) => (item.id === itemId ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0);
      return {
        restaurant: nextItems.length > 0 ? prev.restaurant : null,
        items: nextItems,
      };
    });
  }

  function removeItem(itemId) {
    setCart((prev) => {
      const nextItems = prev.items.filter((item) => item.id !== itemId);
      return {
        restaurant: nextItems.length > 0 ? prev.restaurant : null,
        items: nextItems,
      };
    });
  }

  function clearCart() {
    setCart({ restaurant: null, items: [] });
  }

  function replaceCartWithOrder(order) {
    const items = (order.items || []).map((it) => ({
      id: it.food_item_id,
      name: it.item_name,
      price: Number(it.unit_price),
      quantity: it.quantity,
      image_url: '',
    }));
    setCart({
      restaurant: { id: order.restaurant_id, name: order.restaurant_name },
      items,
    });
  }

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = Number(cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2));
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const deliveryFee = cart.items.length > 0 ? DELIVERY_FEE : 0;
  const grandTotal = Number((subtotal + tax + deliveryFee).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        subtotal,
        tax,
        deliveryFee,
        grandTotal,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        replaceCartWithOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
