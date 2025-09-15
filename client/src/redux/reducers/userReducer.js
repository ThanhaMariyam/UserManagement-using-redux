import { createSlice } from '@reduxjs/toolkit';
import { fetchUsers, createUser, updateUser, deleteUser, uploadProfile } from '../actions/userAction';

const userSlice = createSlice({
  name: 'users',
  initialState: { users: [], loading: false, error: null },
  reducers: {
    fetchUsersStart(state) {
      state.loading = true;
      state.error = null;
    },
    fetchUsersSuccess(state, action) {
      state.users = action.payload;
      state.loading = false;
    },
    fetchUsersFailure(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    updateUserSuccess(state, action) {
      const index = state.users.findIndex((u) => u._id === action.payload._id);
      if (index !== -1) state.users[index] = action.payload;
    },
    deleteUserSuccess(state, action) {
      state.users = state.users.filter((u) => u._id !== action.payload);
    },
    setUsers(state, action) {
      state.users = action.payload;
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.users = action.payload;
        state.loading = false;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.users.push(action.payload);
        state.loading = false;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex((u) => u._id === action.payload._id);
        if (index !== -1) state.users[index] = action.payload;
        state.loading = false;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((u) => u._id !== action.payload);
        state.loading = false;
      })
      .addCase(uploadProfile.fulfilled, (state, action) => {
        const index = state.users.findIndex((u) => u._id === action.meta.arg.id);
        if (index !== -1) state.users[index].profileImage = action.payload.profileImage;
        state.loading = false;
      });
  },
});

export const { fetchUsersStart, fetchUsersSuccess, fetchUsersFailure, updateUserSuccess, deleteUserSuccess, setUsers, setLoading } = userSlice.actions;
export default userSlice.reducer;