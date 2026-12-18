import { API_ENDPOINTS } from './api';
import { useAuthStore } from '../state/auth';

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
