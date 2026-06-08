import cors from 'cors';
import 'dotenv/config'; 
import express from 'express';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import userRoutes from './routes/userRoutes.js';
import tryonRoutes from './routes/tryonRoutes.js';

const app = express();

// === CORS for local dev ===
app.use(cors());

// === Body parser ===
app.use(express.json());

// === JWT Auth Middleware ===
const requireAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // expects: Bearer <token>

  if (!token) return res.status(401).json({ msg: 'Unauthorized - No token' });

  try {
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(403).json({ msg: 'Invalid or expired token' });
  }
};

// === Mount routes ===
app.use('/api/users', userRoutes);
app.use('/api', tryonRoutes);

// === Serve screenshots (protected) ===
const __dirname = path.resolve();

// ── Serve screenshots (per user, protected) ───────────────────────────────
const screenshotsFolders = ['gowns', 'pants', 'shirts', 'jewels'];

screenshotsFolders.forEach(folder => {
  // Serve static files per user
  app.use(`/screenshots/:userId/${folder}`, requireAuth, (req, res, next) => {
    const dirPath = path.join(__dirname, `screenshots/${req.params.userId}/${folder}`);
    express.static(dirPath)(req, res, next);
  });

  // API to list screenshots for logged-in user only
  app.get(`/api/screenshots/${folder}`, requireAuth, (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    let userId;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.userId;
    } catch {
      return res.status(403).json({ msg: 'Invalid token' });
    }

    const dirPath = path.join(__dirname, `screenshots/${userId}/${folder}`);
    if (!fs.existsSync(dirPath)) return res.json([]);

    fs.readdir(dirPath, (err, files) => {
      if (err) return res.status(500).json({ error: 'Unable to list screenshots' });
      const images = files
        .filter(f => /\.(png|jpg|jpeg)$/i.test(f))
        .map(f => `/screenshots/${userId}/${folder}/${f}`);
      res.json(images);
    });
  });
});

// === Log all requests ===
app.use((req, res, next) => {
  console.log(`Request method: ${req.method}, URL: ${req.originalUrl}`);
  next();
});

// === Test root route ===
app.get('/', (req, res) => res.send('API is running'));

// === Start server ===
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error('MongoDB connection error:', err));