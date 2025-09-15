import React from 'react';
import { useSelector } from 'react-redux';
import './Home.css';

const Home = () => {
  const { user } = useSelector((state) => state.auth);
  return (
    <div className="home-container">
      <h2>Welcome, {user?.name || 'User'}!</h2>
      <p>This is your home page.</p>
    </div>
  );
};

export default Home;