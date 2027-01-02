import { API_ENDPOINTS } from './api';

const asCard = (product) => {
    const vendorName = product.vendor && typeof product.vendor === 'object' ? product.vendor.name : '';
    return {
        _id: product._id,
        name: product.name,
        image: product.image || product.images?.[0]?.url || '',
        price: product.price ?? product.minPrice ?? null,
        rating: Number(product.rating) || 0,
        reviewCount: Number(product.reviewCount) || 0,
        badge: product.badge || null,
        brand: product.brand || vendorName || '',
    };
};

export const getFeatureProducts = async (limit = 10) => {
    try {

        const response = await fetch(`${API_ENDPOINTS.GET_FEATURED_PRODUCTS}?limit=${limit}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const data = await response.json();
        if (!data.success) {
            return { success: false, message: data.message };
        }
        return { success: true, products: (data.products || []).map(asCard) };

    } catch (error) {
        console.error("Get featured products error:", error);
        return { success: false, message: "Internal server error" };
    }
}

export const getNewArrivalProducts = async (limit = 8) => {
    try {
        const response = await fetch(`${API_ENDPOINTS.GET_NEW_ARRIVALS}?limit=${limit}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const data = await response.json();
        if (!data.success) {
            return { success: false, message: data.message };
        }
        return { success: true, products: (data.products || []).map(asCard) };
    } catch (error) {
        console.error('Get new arrival products error:', error);
        return { success: false, message: 'Internal server error' };
    }
};

export const getProducts = async ({
    categoryId,
    subcategoryId,
    page,
    limit = 20,
    sort,
    minPrice,
    maxPrice,
    vendorIds,
} = {}) => {
    try {
        const params = new URLSearchParams({ limit: String(limit) });
        if (categoryId) params.set('categoryId', categoryId);
        if (subcategoryId) params.set('subcategoryId', subcategoryId);
        if (page) params.set('page', page);
        if (sort) params.set('sort', sort);
        if (minPrice != null) params.set('minPrice', String(minPrice));
        if (maxPrice != null) params.set('maxPrice', String(maxPrice));
        if (vendorIds?.length) params.set('vendorIds', vendorIds.join(','));
        const response = await fetch(`${API_ENDPOINTS.GET_PRODUCTS}?${params}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        const data = await response.json();
        if (!data.success) {
            return { success: false, message: data.message };
        }
        return {
            success: true,
            products: (data.products || []).map(asCard),
            hasMore: Boolean(data.hasMore),
        };
    } catch (error) {
        console.error('Get products error:', error);
        return { success: false, message: 'Internal server error' };
    }
};



export const getProductDetails = async ({ productId }) => {

    try {

        const response = await fetch(`${API_ENDPOINTS.GET_PRODUCT_BY_ID.replace(':id', productId)}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        const data = await response.json();
        if (!data.success) {
            return { success: false, message: data.message };
        }
        return { success: true, product: data.product };


    } catch (error) {
        console.error('Get product details error:', error);
        return { success: false, message: 'Internal server error' };

    }

}

export const getProductVariants = async ({ productId }) => {
    try {
        const response = await fetch(`${API_ENDPOINTS.GET_PRODUCT_VARIANTS.replace(':productId', productId)}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        const data = await response.json();
        if (!data.success) {
            return { success: false, message: data.message };
        }
        return { success: true, variants: data.variants || [] };
    } catch (error) {
        console.error('Get product variants error:', error);
        return { success: false, message: 'Internal server error' };
    }
};


export const getBrands = async ({ categoryId, subcategoryId } = {}) => {
    try {
        const params = new URLSearchParams();
        if (categoryId) params.set('categoryId', categoryId);
        if (subcategoryId) params.set('subcategoryId', subcategoryId);

        const response = await fetch(`${API_ENDPOINTS.GET_BRANDS}?${params}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        const data = await response.json();
        if (!data.success) {
            return { success: false, message: data.message };
        }
        return { success: true, brands: data.brands || [] };
    } catch (error) {
        console.error('Get brands error:', error);
        return { success: false, message: 'Internal server error' };
    }
};