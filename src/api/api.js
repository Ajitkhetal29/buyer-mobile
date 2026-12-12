import { API_URL } from '../constants/constant';

export const API_ENDPOINTS = {
  /* AUTH */
  LOGIN: `${API_URL}/auth/buyer/login`,
  REGISTER: `${API_URL}/auth/buyer/register`,
  GOOGLE: `${API_URL}/auth/buyer/google`,
  LOGOUT: `${API_URL}/auth/buyer/logout`,
  ME: `${API_URL}/buyer/me`,

  // product 
  GET_FEATURED_PRODUCTS: `${API_URL}/product/featured`,

  // category
  GET_CATEGORY: `${API_URL}/category/list`,

  
};
