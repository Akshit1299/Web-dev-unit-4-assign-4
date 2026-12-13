const jwt = require('jsonwebtoken');

function startChat(io) {
  // check the token before a socket is allowed to connect
  io.use((socket, next) => {
    try {
      socket.user = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      next();
    } catch (err) {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('joinRoom', (room) => {
      if (typeof room !== 'string' || !room) return;

      // one room at a time
      if (socket.room) socket.leave(socket.room);
      socket.room = room;
      socket.join(room);

      console.log(`${socket.id} joined room ${room}`);
      socket.to(room).emit('info', `${socket.user.username} joined the room`);
    });

    socket.on('chatMessage', (text) => {
      if (!socket.room || typeof text !== 'string' || !text.trim()) return;

      // name comes from the token, not from the browser
      const username = socket.user.username;
      console.log(`[${socket.room}] ${username}: ${text}`);
      io.to(socket.room).emit('chatMessage', { username, text });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
}

module.exports = startChat;
