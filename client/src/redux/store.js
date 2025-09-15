import { configureStore } from '@reduxjs/toolkit';
import authReducer from './reducers/authReducer';
import userReducer from './reducers/userReducer';

const store = configureStore({
  reducer: { auth: authReducer, users: userReducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
});
export default store;