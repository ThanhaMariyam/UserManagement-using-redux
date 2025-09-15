import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { setUsers, setLoading, fetchUsersFailure } from '../reducers/userReducer';

export const fetchUsers = createAsyncThunk('users/fetchUsers', async (search, { dispatch }) => {
  dispatch(setLoading(true));
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/users?search=${search}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    dispatch(setUsers(res.data));
    dispatch(setLoading(false));
    return res.data;
  } catch (err) {
    dispatch(fetchUsersFailure(err.response?.data.msg || 'Failed to fetch users'));
    dispatch(setLoading(false));
    throw err;
  }
});

export const createUser = createAsyncThunk('users/createUser', async (userData, { dispatch }) => {
  dispatch(setLoading(true));
  try {
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/users`, userData, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    dispatch(setLoading(false));
    return res.data;
  } catch (err) {
    dispatch(fetchUsersFailure(err.response?.data.msg || 'Failed to create user'));
    dispatch(setLoading(false));
    throw err;
  }
});

export const updateUser = createAsyncThunk('users/updateUser', async ({ id, userData }, { dispatch }) => {
  dispatch(setLoading(true));
  try {
    const res = await axios.put(`${import.meta.env.VITE_API_URL}/api/users/${id}`, userData, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    dispatch(setLoading(false));
    return res.data;
  } catch (err) {
    dispatch(fetchUsersFailure(err.response?.data.msg || 'Failed to update user'));
    dispatch(setLoading(false));
    throw err;
  }
});

export const deleteUser = createAsyncThunk('users/deleteUser', async (id, { dispatch }) => {
  dispatch(setLoading(true));
  try {
    await axios.delete(`${import.meta.env.VITE_API_URL}/api/users/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    dispatch(setLoading(false));
    return id;
  } catch (err) {
    dispatch(fetchUsersFailure(err.response?.data.msg || 'Failed to delete user'));
    dispatch(setLoading(false));
    throw err;
  }
});

export const uploadProfile = createAsyncThunk('users/uploadProfile', async ({ id, file }, { dispatch }) => {
  if (!id || !file) {
    dispatch(fetchUsersFailure('Invalid user ID or file'));
    dispatch(setLoading(false));
    throw new Error('Invalid user ID or file');
  }
  dispatch(setLoading(true));
  try {
    const formData = new FormData();
    formData.append('image', file);
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/users/upload/${id}`, formData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    dispatch(setLoading(false));
    return res.data;
  } catch (err) {
    dispatch(fetchUsersFailure(err.response?.data.msg || 'Failed to upload profile image'));
    dispatch(setLoading(false));
    throw err;
  }
});