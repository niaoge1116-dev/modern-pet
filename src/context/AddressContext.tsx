import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Address {
  id: number;
  name: string;
  phone: string;
  location: string;
  isDefault: boolean;
}

interface AddressContextType {
  addresses: Address[];
  addAddress: (name: string, phone: string, location: string) => void;
  deleteAddress: (id: number) => void;
  setDefaultAddress: (id: number) => void;
  selectedAddress: Address | null;
  setSelectedAddress: (addr: Address | null) => void;
}

const AddressContext = createContext<AddressContextType | undefined>(undefined);

export function AddressProvider({ children }: { children: ReactNode }) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddressState] = useState<Address | null>(null);

  const fetchAddresses = () => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    fetch('/api/addresses', { headers: { Authorization: `Bearer ${userId}` } })
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) return;
        const mapped = data.map((a: any) => ({
          id: a.id, name: a.name, phone: a.phone, location: a.location, isDefault: a.is_default
        }));
        setAddresses(mapped);
        if (mapped.length > 0) {
          const defaultAddr = mapped.find((a: any) => a.isDefault) || mapped[0];
          setSelectedAddressState(prev => prev ? prev : defaultAddr);
        } else {
          setSelectedAddressState(null);
        }
      });
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const addAddress = (name: string, phone: string, location: string) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    fetch('/api/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userId}` },
      body: JSON.stringify({ name, phone, location, is_default: false })
    }).then(() => fetchAddresses());
  };

  const deleteAddress = (id: number) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    fetch(`/api/addresses/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userId}` }
    }).then(() => fetchAddresses());
    if (selectedAddress?.id === id) {
      setSelectedAddressState(null);
    }
  };

  const setDefaultAddress = (id: number) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    fetch(`/api/addresses/${id}/default`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${userId}` }
    }).then(() => fetchAddresses());
  };

  const setSelectedAddress = (addr: Address | null) => {
    setSelectedAddressState(addr);
  };

  // Get current active/selected address: either user manually selected one or the default one
  const activeAddress = selectedAddress || addresses.find(a => a.isDefault) || (addresses.length > 0 ? addresses[0] : null);

  return (
    <AddressContext.Provider value={{
      addresses,
      addAddress,
      deleteAddress,
      setDefaultAddress,
      selectedAddress: activeAddress,
      setSelectedAddress
    }}>
      {children}
    </AddressContext.Provider>
  );
}

export function useAddress() {
  const context = useContext(AddressContext);
  if (context === undefined) {
    throw new Error('useAddress must be used within an AddressProvider');
  }
  return context;
}
