import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUsers, createUser, updateUser, deleteUser, uploadProfile } from '../../redux/actions/userAction';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { users, loading, error } = useSelector((state) => state.users);
  const dispatch = useDispatch();
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', password: '', file: null });
  const [editUserId, setEditUserId] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [errors, setErrors] = useState({ name: '', email: '', password: '' });
  const [isFormValid, setIsFormValid] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');

  useEffect(() => {
    console.log('AdminDashboard.jsx - Fetching users with search:', search);
    dispatch(fetchUsers(search));
  }, [dispatch, search]);

  useEffect(() => {
    console.log('AdminDashboard.jsx - Validating form:', { formData, editUserId, hasSubmitted });
    const validateForm = () => {
      const newErrors = { name: '', email: '', password: '' };
      let valid = true;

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

      if (!formData.email) {
        newErrors.email = 'Email is required';
        valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Invalid email format';
        valid = false;
      }

      if (!editUserId && !formData.password) {
        newErrors.password = 'Password is required';
        valid = false;
      } else if (!editUserId && formData.password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
        valid = false;
      } else if (!editUserId && !/^(?=.*[a-zA-Z])(?=.*\d)/.test(formData.password)) {
        newErrors.password = 'Password must contain at least one letter and one number';
        valid = false;
      }

      if (formData.file && !['image/jpeg', 'image/png', 'image/jpg'].includes(formData.file.type)) {
        setFileError('Please upload a JPEG or PNG image');
        valid = false;
      } else {
        setFileError(null);
      }

      console.log('AdminDashboard.jsx - Validation result:', { newErrors, valid });
      setIsFormValid(valid);
      if (hasSubmitted) {
        setErrors(newErrors);
      } else {
        setErrors({ name: '', email: '', password: '' });
      }
      if (hasSubmitted && valid) {
        setErrors({ name: '', email: '', password: '' });
        setFileError(null);
      }
    };

    validateForm();
  }, [formData, editUserId, hasSubmitted]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    console.log('AdminDashboard.jsx - Search updated:', e.target.value);
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    console.log('AdminDashboard.jsx - handleChange:', { name, value, files });
    setFormData({ ...formData, [name]: name === 'file' ? files[0] || null : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('AdminDashboard.jsx - handleSubmit triggered:', { formData, isFormValid, hasSubmitted });
    setHasSubmitted(true);
    if (!isFormValid) {
      console.log('AdminDashboard.jsx - Form invalid, submission blocked');
      return;
    }
    try {
      if (modalMode === 'edit') {
        const updateData = { name: formData.name, email: formData.email };
        console.log('AdminDashboard.jsx - Updating user:', { id: editUserId, updateData });
        await dispatch(updateUser({ id: editUserId, userData: updateData })).unwrap();
        if (formData.file) {
          console.log('AdminDashboard.jsx - Uploading file for user:', editUserId);
          await dispatch(uploadProfile({ id: editUserId, file: formData.file })).unwrap();
        }
        setEditUserId(null);
      } else {
        console.log('AdminDashboard.jsx - Creating user:', formData);
        const newUser = await dispatch(createUser({ name: formData.name, email: formData.email, password: formData.password })).unwrap();
        if (formData.file) {
          console.log('AdminDashboard.jsx - Uploading file for new user:', newUser._id || newUser.id);
          await dispatch(uploadProfile({ id: newUser._id || newUser.id, file: formData.file })).unwrap();
        }
      }
      setFormData({ name: '', email: '', password: '', file: null });
      setFileError(null);
      setHasSubmitted(false);
      setErrors({ name: '', email: '', password: '' });
      setIsModalOpen(false);
      dispatch(fetchUsers(search));
      console.log('AdminDashboard.jsx - Submission successful');
    } catch (err) {
      console.error('AdminDashboard.jsx - Error saving user:', err);
      setFileError(err.response?.data.msg || 'Failed to save user');
    }
  };

  const handleEdit = (user) => {
    console.log('AdminDashboard.jsx - Editing user:', user);
    setEditUserId(user._id);
    setFormData({ name: user.name, email: user.email, password: '', file: null });
    setFileError(null);
    setHasSubmitted(false);
    setErrors({ name: '', email: '', password: '' });
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleAddUser = () => {
    console.log('AdminDashboard.jsx - Opening add user modal');
    setFormData({ name: '', email: '', password: '', file: null });
    setFileError(null);
    setHasSubmitted(false);
    setErrors({ name: '', email: '', password: '' });
    setEditUserId(null);
    setModalMode('add');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    console.log('AdminDashboard.jsx - Closing modal');
    setIsModalOpen(false);
    setFormData({ name: '', email: '', password: '', file: null });
    setFileError(null);
    setHasSubmitted(false);
    setErrors({ name: '', email: '', password: '' });
    setEditUserId(null);
  };

  const handleDelete = async (id) => {
   const confirmed = window.confirm("Are you sure you want to delete this user?");
  if (!confirmed) return;
    try {
      await dispatch(deleteUser(id)).unwrap();
      dispatch(fetchUsers(search));
    } catch (err) {
      console.error('AdminDashboard.jsx - Error deleting user:', err);
    }
  };

  return (
    <div className="admin-container">
      <style>
        {`
          .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
          }
          .modal {
            background: white;
            padding: 20px;
            border-radius: 5px;
            width: 500px;
            max-width: 90%;
            position: relative;
          }
          .modal .user-form {
            display: flex;
            flex-direction: column;
            gap: 15px;
          }
          .modal .user-form button {
            margin-top: 10px;
          }
          .modal .cancel-button {
            background-color: #6c757d;
          }
          .add-user-button {
            position: absolute;
            top: 90px;
            right: 20px;
            padding: 10px 20px;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
          }
        `}
      </style>
      <h2>Admin Dashboard</h2>
      <button className="add-user-button" onClick={handleAddUser}>
        Add User
      </button>
      <input
        type="text"
        placeholder="Search users by name or email"
        value={search}
        onChange={handleSearch}
        className="search-input"
      />
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{modalMode === 'edit' ? 'Edit User' : 'Add User'}</h3>
            <form className="user-form" onSubmit={handleSubmit}>
              <div>
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  value={formData.name}
                  onChange={handleChange}
                />
                {errors.name && hasSubmitted && <p className="error">{errors.name}</p>}
              </div>
              <div>
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                />
                {errors.email && hasSubmitted && <p className="error">{errors.email}</p>}
              </div>
              {modalMode === 'add' && (
                <div>
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  {errors.password && hasSubmitted && <p className="error">{errors.password}</p>}
                </div>
              )}
              <div>
                <input
                  type="file"
                  name="file"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleChange}
                />
                {fileError && hasSubmitted && <p className="error">{fileError}</p>}
              </div>
              <button type="submit" disabled={loading}>
                {loading ? 'Saving...' : modalMode === 'edit' ? 'Update User' : 'Create User'}
              </button>
              <button type="button" className="cancel-button" onClick={handleCloseModal}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      <table className="user-table">
        <thead>
          <tr>
            <th>Profile Image</th>
            <th>Name</th>
            <th>Email</th>
            {/* <th>Role</th> */}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>
                {user.profileImage ? (
                  <img
                    src={`${import.meta.env.VITE_API_URL}${user.profileImage}`}
                    alt="Profile"
                    width="50"
                    className="profile-image"
                  />
                ) : (
                  'No Image'
                )}
              </td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              {/* <td>{user.role}</td> */}
              <td>
                <button onClick={() => handleEdit(user)}>Edit</button>
                <button onClick={() => handleDelete(user._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {loading && <p>Loading...</p>}
      {!loading && users.length === 0 && <p>No users found</p>}
    </div>
  );
};

export default AdminDashboard;