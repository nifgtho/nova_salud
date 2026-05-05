const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const productRoutes = require('./routes/productRoutes');
const alertRoutes = require('./routes/alertsRoutes');
const salesRoutes = require('./routes/salesRoutes');
const categoriesRoutes = require('./routes/categoriesRoutes');
const customerServiceRoutes = require('./routes/customerServiceRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const frontendPath = path.join(__dirname, '../frontend');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/public', express.static(path.join(frontendPath, 'public')));
app.use('/src', express.static(path.join(frontendPath, 'src')));

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/customer-service', customerServiceRoutes);

app.get('/', (_req, res) => {
  res.sendFile(path.join(frontendPath, 'login.html'));
});

app.get('/dashboard', (_req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, app: 'Botica Nova Salud CRUD' });
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
