import { API_URL } from '../constants/constant';

export const 
API_ENDPOINTS = {
  /* AUTH */
  LOGIN: `${API_URL}/auth/buyer/login`,
  REGISTER: `${API_URL}/auth/buyer/register`,
  GOOGLE: `${API_URL}/auth/buyer/google`,
  LOGOUT: `${API_URL}/auth/buyer/logout`,
  ME: `${API_URL}/me`,

  // product 
  GET_FEATURED_PRODUCTS: `${API_URL}/product/featured`,
  GET_NEW_ARRIVALS: `${API_URL}/product/new-arrivals`,
  GET_PRODUCTS: `${API_URL}/product/list`,
  GET_PRODUCT_BY_ID: `${API_URL}/product/:id`,
  GET_PRODUCT_VARIANTS: `${API_URL}/product/variants/product/:productId`,
  GET_BRANDS: `${API_URL}/product/brands`,

  // cart
  GET_CART: `${API_URL}/cart`,
  ADD_TO_CART: `${API_URL}/cart/add`,
  REMOVE_FROM_CART: `${API_URL}/cart/remove`,

  // wishlist
  GET_WISHLIST: `${API_URL}/wishlist`,
  ADD_TO_WISHLIST: `${API_URL}/wishlist/add`,
  REMOVE_FROM_WISHLIST: `${API_URL}/wishlist/remove`,
  CHECK_PRODUCT_IN_WISHLIST: `${API_URL}/wishlist/check`,


  // category
  GET_CATEGORY: `${API_URL}/category/list`,
  GET_SUBCATEGORY: `${API_URL}/subcategory/list`,

  
};
