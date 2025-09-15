const express = require('express');
     const dotenv = require('dotenv');
     const cors = require('cors');
     const connectDB = require('./config/db');
     const authRoutes = require('./routes/authRoutes');
     const userRoutes = require('./routes/userRoutes');
     const path = require('path');

     dotenv.config();
     connectDB();
     const app = express();

     app.use(cors({
       origin: 'http://localhost:3000',
       methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
       allowedHeaders: ['Content-Type', 'Authorization'],
       credentials: true
     }));

     app.options('*', cors());

     app.use(express.json());
     app.use('/uploads', express.static('uploads'));

     app.use('/api/auth', authRoutes);
     app.use('/api/users', userRoutes);

     const PORT = process.env.PORT || 5000;
     app.listen(PORT, () => console.log(`Server running on port ${PORT}`));