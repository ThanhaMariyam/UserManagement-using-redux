import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logoutUser } from '../../redux/actions/authAction';
import './Navbar.css';

const Navbar = () => {
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();


  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/', { replace: true });
  };

  return (
    <nav className="navbar" >
      <div className="navbar-links">
        {token && user && user.role === 'admin' ? (
          <Link to="/admin">Admin Dashboard</Link>
        ) : (
          <>
            <Link to="/home">Home</Link>
            {token && user && user.role !== 'admin' && <Link to="/profile" >Profile</Link>}
          </>
        )}
      </div>
      <div className="navbar-actions">
        {token && user ? (
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        ) : (
          <Link to="/" className="login-link">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;