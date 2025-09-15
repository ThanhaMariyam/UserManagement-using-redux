import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { loginStart, loginSuccess, loginFailure, logout, clearError } from '../reducers/authReducer';

export const login = createAsyncThunk('auth/login', async ({ email, password }, { dispatch }) => {
  dispatch(loginStart());
  try {
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/login`, { email, password });
    console.log('authAction.js - Login response:', res.data);
    const normalizedUser = { ...res.data.user, _id: res.data.user.id };
    delete normalizedUser.id;
    dispatch(loginSuccess({ user: normalizedUser, token: res.data.token }));
    localStorage.setItem('token', res.data.token);
    return { ...res.data, user: normalizedUser, redirectTo: res.data.user.role === 'admin' ? '/admin' : '/home' };
  } catch (err) {
    dispatch(loginFailure(err.response?.data.msg || 'Login failed'));
    throw err;
  }
});

export const register = createAsyncThunk('auth/register', async ({ name, email, password }, { dispatch }) => {
  dispatch(loginStart());
  try {
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/register`, { name, email, password });
    console.log('authAction.js - Register response:', res.data);
    const normalizedUser = { ...res.data.user, _id: res.data.user.id };
    delete normalizedUser.id;
    dispatch(loginSuccess({ user: normalizedUser, token: res.data.token }));
    localStorage.setItem('token', res.data.token);
    return { ...res.data, user: normalizedUser, redirectTo: '/home' };
  } catch (err) {
    dispatch(loginFailure(err.response?.data.msg || 'Registration failed'));
    throw err;
  }
});

export const validateToken = createAsyncThunk('auth/validateToken', async (_, { dispatch }) => {
  const token = localStorage.getItem('token');
  console.log('authAction.js - Validating token:', token);
  if (!token) {
    console.log('authAction.js - No token found, skipping validation');
    return;
  }
  dispatch(loginStart());
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('authAction.js - Validate token response:', res.data);
    const normalizedUser = { ...res.data.user, _id: res.data.user.id }; 
    delete normalizedUser.id;
    dispatch(loginSuccess({ user: normalizedUser, token }));
  } catch (err) {
    console.error('authAction.js - Token validation error:', err);
    localStorage.removeItem('token');
    dispatch(loginFailure(err.response?.data.msg || 'Invalid token'));
  }
});

export const logoutUser = () => (dispatch) => {
  dispatch(logout());
  localStorage.removeItem('token');
};

export { clearError };