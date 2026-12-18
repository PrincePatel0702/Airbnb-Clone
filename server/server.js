require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use('/api/auth', require('./routes/auth'));
<<<<<<< HEAD
app.use('/api/listings', require('./routes/listings'));
=======
>>>>>>> 17dfcfdd79cdb0da202c42d605142eba3d30e1cd

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
