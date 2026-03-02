// src/config/database.ts
import Database from 'better-sqlite3';
import path from 'path';

// Caminho do banco de dados SQLite
const DB_PATH = path.join(__dirname, '../../data/study.db');

// Criar conexão com o banco
const db = new Database(DB_PATH);

// Habilitar chaves estrangeiras
db.pragma('foreign_keys = ON');

// Criar tabelas se não existirem
const initDatabase = () => {
  // Tabela de usuários
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      phone TEXT PRIMARY KEY,
      name TEXT,
      study_time TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de matérias
  db.exec(`
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (phone) REFERENCES users(phone)
    )
  `);

  // Tabela de notas de simulados
  db.exec(`
    CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      grade REAL NOT NULL,
      date TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (phone) REFERENCES users(phone)
    )
  `);

  // Tabela de METAS por matéria
  db.exec(`
    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      target_grade REAL NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(phone, subject_name),
      FOREIGN KEY (phone) REFERENCES users(phone)
    )
  `);

  // Tabela de LEMBRETES (múltiplos horários)
  db.exec(`
    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      time TEXT NOT NULL,
      subject_name TEXT,
      message TEXT,
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (phone) REFERENCES users(phone)
    )
  `);

  // Tabela de CRONOGRAMA SEMANAL
  db.exec(`
    CREATE TABLE IF NOT EXISTS weekly_schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      day_of_week INTEGER NOT NULL,
      subject_name TEXT NOT NULL,
      time TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (phone) REFERENCES users(phone)
    )
  `);

  console.log('✅ Banco de dados inicializado com sucesso!');
};

export { db, initDatabase };