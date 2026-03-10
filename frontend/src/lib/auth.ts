import { Merchant } from '@/types';

export const setAuth = (token: string, merchant: Merchant) => {
    localStorage.setItem('token', token);
    localStorage.setItem('merchant', JSON.stringify(merchant));
};

export const getToken = () => {
    return localStorage.getItem('token');
};

export const getMerchant = (): Merchant | null => {
    const merchant = localStorage.getItem('merchant');
    return merchant ? JSON.parse(merchant) : null;
};

export const clearAuth = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('merchant');
};

export const isAuthenticated = (): boolean => {
    return !!getToken();
};