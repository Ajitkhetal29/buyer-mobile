import { API_URL } from '../constants/constant';

export const API_ENDPOINTS = {
  /* AUTH */
  LOGIN: `${API_URL}/auth/buyer/login`,
  REGISTER: `${API_URL}/auth/buyer/register`,
  GOOGLE: `${API_URL}/auth/buyer/google`,
  LOGOUT: `${API_URL}/auth/buyer/logout`,
  ME: `${API_URL}/me`,

  // product 
  GET_FEATURED_PRODUCTS: `${API_URL}/product/featured`,
  GET_PRODUCTS: `${API_URL}/product/list`,
  GET_PRODUCT_BY_ID: `${API_URL}/product/:id`,
  GET_PRODUCT_VARIANTS: `${API_URL}/product/variants/product/:productId`,

  // cart
  ADD_TO_CART: `${API_URL}/cart/add`,


  // category
  GET_CATEGORY: `${API_URL}/category/list`,
  GET_SUBCATEGORY: `${API_URL}/subcategory/list`,

  
};
