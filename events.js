const EventEmitter = require('events');

const appEvents = new EventEmitter();

appEvents.on('userRegistered', (user) => {
  console.log(`[event] new user registered: ${user.username}`);
});

appEvents.on('userLoggedIn', (user) => {
  console.log(`[event] ${user.username} logged in`);
});

appEvents.on('noteCreated', (note) => {
  console.log(`[event] note created: "${note.title}"`);
});

appEvents.on('noteUpdated', (note) => {
  console.log(`[event] note updated: "${note.title}"`);
});

appEvents.on('noteDeleted', (note) => {
  console.log(`[event] note deleted: "${note.title}"`);
});

module.exports = appEvents;
