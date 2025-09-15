import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    loading: false,
    error: null,
  },
  reducers: {
    loginStart(state) {
      state.loading = true;
      state.error = null;
    },
    loginSuccess(state, action) {
      console.log('authReducer.js - Setting auth state:', action.payload);
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.loading = false;
      state.error = null;
      
    },
    loginFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.loading = false;
      state.error = null;
    },
    clearError(state) {
      state.error = null;
    },
    updateUserProfile(state, action) {
      state.user = { ...state.user, profileImage: action.payload.profileImage };
    },
  },
});

export const { loginStart, loginSuccess, loginFailure, logout, clearError, updateUserProfile, } = authSlice.actions;
export default authSlice.reducer;