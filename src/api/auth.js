import { API_ENDPOINTS } from './api';
import { useAuthStore } from '../state/auth';

export const login = async (email, password) => {

  try {
    console.log("login called")
    const response = await fetch(API_ENDPOINTS.LOGIN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    console.log('login resposne', data.token , data.user)
    if (data.token) {
      await useAuthStore.getState().setSession(data.token, data.user ?? null);
    }
    return data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const register = async (name, email, password) => {
  try {
    const response = await fetch(API_ENDPOINTS.REGISTER, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await response.json();
    if (data.token) {
      await useAuthStore.getState().setSession(data.token, data.user ?? null);
    }
    return data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const loginWithGoogle = async (idToken) => {
  try {
    const response = await fetch(API_ENDPOINTS.GOOGLE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    const data = await response.json();
    if (data.token) {
      await useAuthStore.getState().setSession(data.token, data.user ?? null);
    }
    return data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const getMe = async () => {
  try {
    const token = useAuthStore.getState().token;
    if (!token) return { success: false, message: 'No token' };

    const response = await fetch(API_ENDPOINTS.ME, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (data.success && data.user) {
      useAuthStore.setState({ user: data.user });
    }
    return { ...data, status: response.status };
  } catch (error) {
    return { success: false, message: error.message, networkError: true };
  }
};

export const logout = async () => {
  try {
    const token = useAuthStore.getState().token;
    const response = await fetch(API_ENDPOINTS.LOGOUT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const data = await response.json();
    await useAuthStore.getState().logout();
    router.replace('/welcome');
    return data;
  } catch (error) {
    await useAuthStore.getState().logout();
    return { success: false, message: error.message };
  }
};
