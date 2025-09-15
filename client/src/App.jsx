import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { validateToken } from './redux/actions/authAction';
import Navbar from './components/Navbar/Navbar';
import Auth from './pages/Auth/Auth';
import Home from './pages/Home/Home';
import Profile from './pages/Profile/Profile';
import AdminDashboard from './pages/AdminDashboard/AdminDashboard';
import './App.css';

const ProtectedRoute = ({ children, requireAdmin = false, nonAdminOnly = false }) => {
  const { user, token  } = useSelector((state) => state.auth);

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }
  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/home" replace />;
  }
  if (nonAdminOnly && user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  return children;
};

const App = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== '/') {

      dispatch(validateToken());
    }
  }, [dispatch, location.pathname]);

  return (
    <>
      {location.pathname !== '/' && <Navbar />}
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route
          path="/home"
          element={
            <ProtectedRoute nonAdminOnly>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute nonAdminOnly>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

const AppWrapper = () => (
  <Router>
    <App />
  </Router>
);

export default AppWrapper;