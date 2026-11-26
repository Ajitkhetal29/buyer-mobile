import * as SecureStore from 'expo-secure-store';
import { API_URL } from './api';

const saveToken = async (token) => {
  if (token) {
    await SecureStore.setItemAsync('shopzo_buyer_token', token);
  }
};

export const login = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/auth/buyer/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (data.token) await saveToken(data.token);
    return data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const register = async (name, email, password) => {
  try {
    const response = await fetch(`${API_URL}/auth/buyer/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await response.json();
    if (data.token) await saveToken(data.token);
    return data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const loginWithGoogle = async (idToken) => {
  try {
    const response = await fetch(`${API_URL}/auth/buyer/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    const data = await response.json();
    if (data.token) await saveToken(data.token);
    return data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};
