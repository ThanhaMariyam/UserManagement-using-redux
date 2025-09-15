import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { login, register, clearError } from '../../redux/actions/authAction';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

const Auth = () => {
  const { user, token, loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [isFormValid, setIsFormValid] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);


  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    console.log('Auth.jsx - Auth state:', { user, token, loading });
    if (!loading && user && token) {
      const redirectTo = user.role === 'admin' ? '/admin' : '/home';
      console.log('Auth.jsx - Redirecting to:', redirectTo);
      navigate(redirectTo, { replace: true });
    }
  }, [user, token, loading, navigate]);


  useEffect(() => {
    console.log('Auth.jsx - Validating form:', { formData, isLogin, hasSubmitted });
    const validateForm = () => {
      const newErrors = { name: '', email: '', password: '', confirmPassword: '' };
      let valid = true;

      if (!isLogin) {
        if (!formData.name) {
          newErrors.name = 'Name is required';
          valid = false;
        } else if (formData.name.length < 3) {
          newErrors.name = 'Name must be at least 3 characters';
          valid = false;
        } else if (!/^[a-zA-Z\s]+$/.test(formData.name.trim())) {
          newErrors.name = 'Name can only contain letters and spaces';
          valid = false;
        }
      }

      if (!formData.email) {
        newErrors.email = 'Email is required';
        valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Invalid email format';
        valid = false;
      }

      if (!formData.password) {
        newErrors.password = 'Password is required';
        valid = false;
      } else if (formData.password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
        valid = false;
      } else if (!/^(?=.*[a-zA-Z])(?=.*\d)/.test(formData.password)) {
        newErrors.password = 'Password must contain at least one letter and one number';
        valid = false;
      }

      if (!isLogin && !formData.confirmPassword) {
        newErrors.confirmPassword = 'Confirm password is required';
        valid = false;
      } else if (!isLogin && formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
        valid = false;
      }

      console.log('Auth.jsx - Validation result:', { newErrors, valid });
      setIsFormValid(valid);
      if (hasSubmitted) {
        setErrors(newErrors);
      } else {
        setErrors({ name: '', email: '', password: '', confirmPassword: '' });
      }
      if (hasSubmitted && valid) {
        setErrors({ name: '', email: '', password: '', confirmPassword: '' });
      }
    };

    validateForm();
  }, [formData, isLogin, hasSubmitted]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log('Auth.jsx - handleChange:', { name, value });
    setFormData({ ...formData, [name]: value });
    dispatch(clearError()); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Auth.jsx - handleSubmit triggered:', { formData, isFormValid, hasSubmitted });
    setHasSubmitted(true);
    if (!isFormValid) {
      console.log('Auth.jsx - Form invalid, submission blocked');
      return;
    }
    try {
      if (isLogin) {
        console.log('Auth.jsx - Logging in:', { email: formData.email, password: formData.password });
        await dispatch(login({ email: formData.email, password: formData.password })).unwrap();
      } else {
        console.log('Auth.jsx - Registering:', formData);
        await dispatch(register({ name: formData.name, email: formData.email, password: formData.password })).unwrap();
      }
      setFormData({ name: '', email: '', password: '', confirmPassword: '' });
      setHasSubmitted(false);
      setErrors({ name: '', email: '', password: '', confirmPassword: '' });
      console.log('Auth.jsx - Submission successful');
    } catch (err) {
      console.error('Auth.jsx - Error:', err);
    }
  };

  const handleToggle = () => {
    setIsLogin(!isLogin);
    setFormData({ name: '', email: '', password: '', confirmPassword: '' });
    setErrors({ name: '', email: '', password: '', confirmPassword: '' });
    setHasSubmitted(false);
    dispatch(clearError()); // Clear backend error on toggle
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isLogin ? 'Login' : 'Register'}</h2>
        {error && error !== 'No token found' && <p className="error global-error" style={{textAlign:'center',margin:'10px 0px'}}>{error}</p>}
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="input-group">
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && hasSubmitted && <p className="error">{errors.name}</p>}
            </div>
          )}
          <div className="input-group">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && hasSubmitted && <p className="error">{errors.email}</p>}
          </div>
          <div className="input-group">
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
            />
            {errors.password && hasSubmitted && <p className="error">{errors.password}</p>}
          </div>
          {!isLogin && (
            <div className="input-group">
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              {errors.confirmPassword && hasSubmitted && <p className="error">{errors.confirmPassword}</p>}
            </div>
          )}
          <button type="submit" disabled={loading}>
            {loading ? 'Processing...' : isLogin ? 'Login' : 'Register'}
          </button>
        </form>
        <p className="toggle-text">
          {isLogin ? 'Need an account?' : 'Already have an account?'}{' '}
          <span onClick={handleToggle} className="toggle-link">
            {isLogin ? 'Register' : 'Login'}
          </span>
        </p>
      </div>
    </div>
  );
};

export default Auth;