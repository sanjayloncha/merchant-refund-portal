import { useState, useEffect } from 'react';
import { Merchant } from '@/types';
import { getMerchant, isAuthenticated, clearAuth } from '@/lib/auth';

export const useAuth = () => {
    const [merchant, setMerchant] = useState<Merchant | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated()) {
            setMerchant(getMerchant());
        }
        setLoading(false);
    }, []);

    const logout = () => {
        clearAuth();
        window.location.href = '/login';
    };

    return { merchant, loading, logout };
};