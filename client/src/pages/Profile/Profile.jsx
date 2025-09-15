import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { uploadProfile } from '../../redux/actions/userAction';
import { updateUserProfile } from '../../redux/reducers/authReducer';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

const Profile = () => {
  const { user, token } = useSelector((state) => state.auth);
  const { loading, error } = useSelector((state) => state.users);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState(null);

  useEffect(() => {
    console.log('Profile.jsx - Auth state:', { user, token, loading });
    if (!token) {
      console.error('No token found, redirecting to login');
      navigate('/');
    }
  }, [user, token, navigate]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && !['image/jpeg', 'image/png', 'image/jpg'].includes(selectedFile.type)) {
      setFileError('Please upload a JPEG or PNG image');
      setFile(null);
    } else {
      setFile(selectedFile);
      setFileError(null);
    }
    console.log('Profile.jsx - Selected file:', selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Profile.jsx - Submit triggered:', { userId: user?._id, file, loading });
    if (!file) {
      console.error('No file selected');
      setFileError('Please select a file');
      return;
    }
    if (!user || !user._id) {
      console.error('User ID is undefined', { user, token });
      return;
    }
    try {
      const result = await dispatch(uploadProfile({ id: user._id, file })).unwrap();
      dispatch(updateUserProfile({ profileImage: result.profileImage }));
      setFile(null);
      console.log('Profile.jsx - Upload successful', result);
    } catch (err) {
      console.error('Profile.jsx - Upload error:', err);
      setFileError(err.response?.data.msg || 'Failed to upload image');
    }
  };

  if (!user || !token) {
    return <p className="loading">Loading user data...</p>;
  }

  return (
    <div className="profile-container">
      <h2>Profile</h2>
      <p>Name: <span className='user-info'>{user.name}</span></p>
      <p>Email: <span className='user-info'>{user.email}</span></p>
      {user.profileImage && (
        <img
          src={`${import.meta.env.VITE_API_URL}${user.profileImage}`}
          alt="Profile"
          width="100"
          onError={(e) => console.error('Profile.jsx - Image load error:', e)}
        />
      )}
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <input type="file" accept="image/jpeg,image/png,image/jpg" onChange={handleFileChange} />
          {fileError && <span className="error">{fileError}</span>}
        </div>
        <button type="submit" disabled={loading || !file || !user._id}>
          {loading ? 'Uploading...' : 'Upload Profile Image'}
        </button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  );
};

export default Profile;