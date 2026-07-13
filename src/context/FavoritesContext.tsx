import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from '../types';
interface FavoritesContextType {
  favorites: number[];
  toggleFavorite: (id: number) => void;
  isFavorite: (id: number) => boolean;
  favoriteProducts: Product[];
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider = ({ children }: { children: ReactNode }) => {
  const [favorites, setFavorites] = useState<number[]>([]);

  const fetchFavorites = () => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    fetch('/api/favorites', { headers: { Authorization: `Bearer ${userId}` } })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setFavorites(data);
      });
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const toggleFavorite = (id: number) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    
    // Optimistic UI update
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(favId => favId !== id) : [...prev, id]
    );

    fetch('/api/favorites/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userId}` },
      body: JSON.stringify({ product_id: id })
    }).catch(() => fetchFavorites()); // Revert if failed
  };

  const isFavorite = (id: number) => favorites.includes(id);

  const [allProducts, setAllProducts] = useState<Product[]>([]);

  React.useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setAllProducts(data))
      .catch(console.error);
  }, []);

  const uniqueProducts = allProducts.filter((v,i,a)=>a.findIndex(v2=>(v2.id===v.id))===i);
  
  const favoriteProducts = uniqueProducts.filter(p => favorites.includes(p.id));

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite, favoriteProducts }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
