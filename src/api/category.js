import { API_ENDPOINTS } from './api';

const getCategories = async () => {
  try {
    const response = await fetch(API_ENDPOINTS.GET_CATEGORY, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    if (!data.success) {
      return { success: false, message: data.message };
    }
    return { success: true, categories: data.categories };
  } catch (error) {
    console.error('Get categories error:', error);
    return { success: false, message: 'Internal server error' };
  }
};

export default getCategories;
