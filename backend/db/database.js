const Datastore = require('nedb-promises');
const path = require('path');

const dbPath = path.join(__dirname, '../data');

const db = {
  users: Datastore.create({ filename: path.join(dbPath, 'users.db'), autoload: true }),
  quizzes: Datastore.create({ filename: path.join(dbPath, 'quizzes.db'), autoload: true }),
  attempts: Datastore.create({ filename: path.join(dbPath, 'attempts.db'), autoload: true }),
};

module.exports = db;
