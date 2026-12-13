// small file based database, everything is saved in data.json
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const file = path.join(__dirname, 'data.json');

function read() {
  if (!fs.existsSync(file)) {
    return { users: [], notes: [] };
  }
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

function save(data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function newId() {
  return crypto.randomBytes(12).toString('hex');
}

module.exports = { read, save, newId };
