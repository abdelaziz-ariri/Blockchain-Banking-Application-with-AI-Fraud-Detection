const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Initialisation de la base de données
db.serialize(() => {
  // Table des utilisateurs
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    account_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    rib TEXT NOT NULL,
    role TEXT DEFAULT 'client',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Insérer des utilisateurs de test
  const insertUser = db.prepare(`INSERT OR IGNORE INTO users 
    (id, username, password, account_id, name, rib, role) 
    VALUES (?, ?, ?, ?, ?, ?, ?)`);

  const users = [
    {
      id: '1',
      username: 'client1',
      password: bcrypt.hashSync('password123', 10),
      account_id: 'ACC001',
      name: 'Jean Dupont',
      rib: 'FR7630001007941234567890185',
      role: 'client'
    },
    {
      id: '2',
      username: 'client2', 
      password: bcrypt.hashSync('password123', 10),
      account_id: 'ACC002',
      name: 'Marie Martin',
      rib: 'FR7630001007941234567890186',
      role: 'client'
    },
    {
      id: 'admin',
      username: 'admin',
      password: bcrypt.hashSync('admin123', 10),
      account_id: 'ADMIN001',
      name: 'Administrateur Système',
      rib: 'FR7630001007941234567890187',
      role: 'admin'
    }
  ];

  users.forEach(user => {
    insertUser.run(
      user.id,
      user.username,
      user.password,
      user.account_id,
      user.name,
      user.rib,
      user.role
    );
  });

  insertUser.finalize();

  console.log('📊 Base de données initialisée avec les utilisateurs de test');
});

module.exports = db;