import { API_ENDPOINTS } from './api';
import { useAuthStore } from '../state/auth';

export const getWishlist = async () => {
    try {
        const token = useAuthStore.getState().token;
        console.log(" get wishlist called",token);
        if (!token) {
            return { success: false, unauthorized: true, message: 'Please sign in' };
        }

        const response = await fetch(API_ENDPOINTS.GET_WISHLIST, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await response.json();
        console.log(" get wishlist result",data);
        if (!response.ok) {
            return { success: false, message: data.message || 'Could not load wishlist' };
        }
        return { success: true, items: data.data?.items || [] };
    } catch (error) {
        console.error('Get wishlist error:', error);
        return { success: false, message: 'Internal server error' };
    }
};

export const addToWishlist = async ({ productId }) => {
    try {
        const token = useAuthStore.getState().token;
        console.log(" add to wishlist called",token, productId);
        if (!token) {
            return { success: false, unauthorized: true, message: 'Please sign in' };
        }

        const response = await fetch(API_ENDPOINTS.ADD_TO_WISHLIST, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ productId }),
        });

        const data = await response.json();
        console.log(" add to wishlist result",data);
        if (!response.ok) {
            return { success: false, message: data.message || 'Could not add to wishlist' };
        }
        return { success: true, wishlist: data.data };
    } catch (error) {
        console.error('Add to wishlist error:', error);
        return { success: false, message: 'Internal server error' };
    }
};

export const removeFromWishlist = async ({ productId }) => {
    try {
        const token = useAuthStore.getState().token;
        console.log(" remove from wishlist called",token, productId);
        if (!token) {
            return { success: false, unauthorized: true, message: 'Please sign in' };
        }

        const response = await fetch(API_ENDPOINTS.REMOVE_FROM_WISHLIST, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ productId }),
        });

        const data = await response.json();
        console.log(" remove from wishlist result",data);
        if (!response.ok) {
            return { success: false, message: data.message || 'Could not remove from wishlist' };
        }
        return { success: true, wishlist: data.data };
    } catch (error) {
        console.error('Remove from wishlist error:', error);
        return { success: false, message: 'Internal server error' };
    }
};

export const checkProductInWishlist = async ({ productId }) => {
    try {
        const token = useAuthStore.getState().token;

        console.log(" check product in wishlist called",token, productId);
        if (!token) {
            return { success: false, unauthorized: true, message: 'Please sign in' };
        }

        const response = await fetch(API_ENDPOINTS.CHECK_PRODUCT_IN_WISHLIST, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ productId }),
        });

        const data = await response.json();
        console.log(" check product in wishlist result",data);
        if (!response.ok) {
            return { success: false, message: data.message || 'Could not check product in wishlist' };
        }
        return { success: true, available: data.available };
    } catch (error) {
        console.error('Check product in wishlist error:', error);
        return { success: false, message: 'Internal server error' };
    }
};