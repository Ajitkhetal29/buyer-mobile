import { API_ENDPOINTS } from './api';


const getFeatureProducts = async () => {
    try {

        const response = await fetch(API_ENDPOINTS.GET_FEATURED_PRODUCTS, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const data = await response.json();
        if (!data.success) {
            return { success: false, message: data.message };
        }
        return { success: true, products: data.products };

    } catch (error) {
        console.error("Get featured products error:", error);
        return { success: false, message: "Internal server error" };
    }
}

export default getFeatureProducts;