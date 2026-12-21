import { API_ENDPOINTS } from './api';
import { useAuthStore } from '../state/auth';

const request = async (url, options = {}) => {
    const token = useAuthStore.getState().token;
    if (!token) return { success: false, unauthorized: true, message: 'Please sign in' };
    try {
        const response = await fetch(url, {
            ...options,
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...options.headers },
        });
        const data = await response.json();
        return response.ok ? { success: true, cart: data.data } : { success: false, message: data.message || 'Cart request failed' };
    } catch {
        return { success: false, message: 'Could not connect to the server' };
    }
};

export const getCart = async () => {
    const result = await request(API_ENDPOINTS.GET_CART);
    return result.success ? { ...result, items: result.cart?.items || [] } : result;
};

export const removeFromCart = ({ variantId }) => request(API_ENDPOINTS.REMOVE_FROM_CART, {
    method: 'DELETE', body: JSON.stringify({ variantId }),
});

export const addToCart = async ({ variantId, quantity = 1 }) => {
    try {
        const token = useAuthStore.getState().token;
        if (!token) {
            return { success: false, unauthorized: true, message: 'Please sign in' };
        }

        const response = await fetch(API_ENDPOINTS.ADD_TO_CART, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ variantId, quantity }),
        });

        const data = await response.json();
        if (!response.ok) {
            return { success: false, message: data.message || 'Could not add to cart' };
        }
        return { success: true, cart: data.data };
    } catch (error) {
        console.error('Add to cart error:', error);
        return { success: false, message: 'Internal server error' };
    }
};
