import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Product = {
  id: number;
  name: string;
  price: string | number;
  description?: string;
  image: string;
};

export type CartItem = {
  id: number;
  name: string;
  price: number;
  description?: string;
  image: string;
  quantity: number;
  selected: boolean;
};

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  toggleSelect: (id: number) => void;
  toggleSelectAll: () => void;
  totalQuantity: number;
  subtotal: number;
  tax: number;
  total: number;
  allSelected: boolean;
  clearCart: () => void;
  clearSelected: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await fetch('/api/cart');
        if (response.ok) {
          const data = await response.json();
          setCartItems(data.map((item: any) => ({
            ...item,
            selected: true
          })));
        }
      } catch (error) {
        console.error('Failed to fetch cart:', error);
      }
    };
    fetchCart();
  }, []);

  const addToCart = (product: Product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + quantity, selected: true } : item
        );
      }
      
      let numericPrice = 0;
      if (typeof product.price === 'string') {
        numericPrice = parseFloat(product.price.replace(/[^0-9.-]+/g, ''));
      } else {
        numericPrice = product.price;
      }

      return [...prev, { 
        id: product.id,
        name: product.name,
        description: product.description,
        image: product.image,
        price: numericPrice,
        quantity: quantity, 
        selected: true 
      }];
    });
  };

  const removeFromCart = (id: number) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(id);
      return;
    }
    setCartItems(prev => prev.map(item => item.id === id ? { ...item, quantity } : item));
  };

  const toggleSelect = (id: number) => {
    setCartItems(prev => prev.map(item => item.id === id ? { ...item, selected: !item.selected } : item));
  };

  const allSelected = cartItems.length > 0 && cartItems.every(item => item.selected);

  const toggleSelectAll = () => {
    setCartItems(prev => prev.map(item => ({ ...item, selected: !allSelected })));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const clearSelected = () => {
    setCartItems(prev => prev.filter(item => !item.selected));
  };

  const totalQuantity = cartItems.length;
  
  const subtotal = cartItems.filter(i => i.selected).reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal > 0 ? subtotal * 0.08 : 0; // 8% tax
  const total = subtotal + tax;

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      toggleSelect, 
      toggleSelectAll,
      totalQuantity, 
      subtotal, 
      tax, 
      total,
      allSelected,
      clearCart,
      clearSelected
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
