const router = require('express').Router();

const db = require('../db');
const appEvents = require('../events');
const { verifyToken } = require('../middleware/auth');

// every notes route needs a valid token
router.use(verifyToken);

// a user can only reach his own notes
function findNote(data, req) {
  return data.notes.find((n) => n._id === req.params.id && n.owner === req.user.id);
}

router.get('/', (req, res) => {
  const notes = db.read().notes.filter((n) => n.owner === req.user.id);
  res.json(notes);
});

router.get('/:id', (req, res) => {
  const note = findNote(db.read(), req);
  if (!note) return res.status(404).json({ message: 'Note not found' });
  res.json(note);
});

router.post('/', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }

  const data = db.read();
  const now = new Date().toISOString();
  const note = {
    _id: db.newId(),
    title,
    content,
    owner: req.user.id,
    createdAt: now,
    updatedAt: now,
  };
  data.notes.push(note);
  db.save(data);

  appEvents.emit('noteCreated', note);
  res.status(201).json(note);
});

router.put('/:id', (req, res) => {
  const data = db.read();
  const note = findNote(data, req);
  if (!note) return res.status(404).json({ message: 'Note not found' });

  const { title, content } = req.body;
  if (title) note.title = title;
  if (content) note.content = content;
  note.updatedAt = new Date().toISOString();
  db.save(data);

  appEvents.emit('noteUpdated', note);
  res.json(note);
});

router.delete('/:id', (req, res) => {
  const data = db.read();
  const note = findNote(data, req);
  if (!note) return res.status(404).json({ message: 'Note not found' });

  data.notes = data.notes.filter((n) => n._id !== note._id);
  db.save(data);

  appEvents.emit('noteDeleted', note);
  res.json({ message: 'Note deleted' });
});

module.exports = router;
