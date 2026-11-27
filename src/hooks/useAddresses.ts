/**
 * useAddresses — fetch, create, update, delete saved delivery addresses.
 */
import { useState, useEffect, useCallback } from 'react';

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressInput {
  label?: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  isDefault?: boolean;
}

interface UseAddressesResult {
  addresses: UserAddress[];
  loading: boolean;
  error: string;
  refresh: () => void;
  createAddress: (input: AddressInput) => Promise<UserAddress | null>;
  updateAddress: (id: string, input: Partial<AddressInput>) => Promise<UserAddress | null>;
  deleteAddress: (id: string) => Promise<boolean>;
  setDefault: (id: string) => Promise<boolean>;
}

export function useAddresses(): UseAddressesResult {
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [tick, setTick]           = useState(0);

  const refresh = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetch('/api/addresses')
      .then(r => r.json())
      .then((d: { addresses?: UserAddress[]; error?: string }) => {
        if (cancelled) return;
        if (d.error) { setError(d.error); return; }
        setAddresses(d.addresses ?? []);
      })
      .catch(e => { if (!cancelled) setError(String(e)); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [tick]);

  const createAddress = useCallback(async (input: AddressInput): Promise<UserAddress | null> => {
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const d = await res.json() as { address?: UserAddress; error?: string };
    if (!res.ok || !d.address) return null;
    refresh();
    return d.address;
  }, [refresh]);

  const updateAddress = useCallback(async (id: string, input: Partial<AddressInput>): Promise<UserAddress | null> => {
    const res = await fetch(`/api/addresses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const d = await res.json() as { address?: UserAddress; error?: string };
    if (!res.ok || !d.address) return null;
    refresh();
    return d.address;
  }, [refresh]);

  const deleteAddress = useCallback(async (id: string): Promise<boolean> => {
    const res = await fetch(`/api/addresses/${id}`, { method: 'DELETE' });
    if (!res.ok) return false;
    refresh();
    return true;
  }, [refresh]);

  const setDefault = useCallback(async (id: string): Promise<boolean> => {
    const result = await updateAddress(id, { isDefault: true });
    return result !== null;
  }, [updateAddress]);

  return { addresses, loading, error, refresh, createAddress, updateAddress, deleteAddress, setDefault };
}
