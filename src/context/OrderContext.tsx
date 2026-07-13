import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type OrderStatus = '待付款' | '待发货' | '待收货' | '已完成' | '售后';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  status: string;
  tab: OrderStatus;
  date: string;
  total: number;
  image: string;
  name: string;
  quantity: number;
  logistics: string;
  items?: OrderItem[];
}

interface OrderContextType {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, newTab: OrderStatus, newStatus: string, logistics: string) => void;
  deleteOrder: (orderId: string) => void;
  points: number;
  addPoints: (points: number) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = () => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    fetch('/api/orders', { headers: { Authorization: `Bearer ${userId}` } })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setOrders(data);
      });
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const [points, setPoints] = useState(0);

  const addOrder = (order: Order) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    setOrders(prev => [order, ...prev]);
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userId}` },
      body: JSON.stringify(order)
    }).then(() => fetchOrders());
  };

  const updateOrderStatus = (orderId: string, newTab: OrderStatus, newStatus: string, logistics: string) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, tab: newTab, status: newStatus, logistics } : o));
    fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userId}` },
      body: JSON.stringify({ tab: newTab, status: newStatus, logistics })
    }).then(() => fetchOrders());
  };

  const addPoints = (amount: number) => {
    setPoints(prev => prev + amount);
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    fetch('/api/profile/points', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userId}` },
      body: JSON.stringify({ points: amount })
    }).catch(console.error);
  };

  const deleteOrder = (orderId: string) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    setOrders(prev => prev.filter(o => o.id !== orderId));
    fetch(`/api/orders/${orderId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userId}` }
    }).then(() => fetchOrders());
  };

  return (
    <OrderContext.Provider value={{ orders, addOrder, updateOrderStatus, deleteOrder, points, addPoints }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
}
