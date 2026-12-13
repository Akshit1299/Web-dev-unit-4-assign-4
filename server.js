require('dotenv').config();

const express = require('express');
const http = require('http');
const path = require('path');
const bcrypt = require('bcrypt');
const { Server } = require('socket.io');

const db = require('./db');
const authRoutes = require('./routes/auth');
const noteRoutes = require('./routes/notes');
const adminRoutes = require('./routes/admin');
const startChat = require('./chat');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.log(err.message);
  res.status(err.status || 500).json({ message: 'Something went wrong' });
});

startChat(io);

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  const data = db.read();

  if (data.users.some((u) => u.email === email)) return;

  data.users.push({ _id: db.newId(), username: 'admin', email, password, role: 'admin' });
  db.save(data);
}

const PORT = process.env.PORT || 5000;

createAdmin().then(() => {
  server.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
  });
});
