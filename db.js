const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'db.json');

// DB faylni yuklash yoki yangi yaratish
function loadDB() {
  if (fs.existsSync(DB_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch (e) {
      return { movies: [] };
    }
  }
  return { movies: [] };
}

// DB ni saqlash
function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Barcha kinolarni olish
function getAllMovies() {
  const db = loadDB();
  return db.movies || [];
}

// Kino kodiga qarab olish
function getMovie(code) {
  const db = loadDB();
  return db.movies.find(m => m.code === code) || null;
}

// Kino qo'shish
function addMovie({ code, title, fileId }) {
  const db = loadDB();
  db.movies.push({ code, title, fileId, views: 0 });
  saveDB(db);
}

// Kino o'chirish
function deleteMovie(code) {
  const db = loadDB();
  const index = db.movies.findIndex(m => m.code === code);
  if (index === -1) return false;
  db.movies.splice(index, 1);
  saveDB(db);
  return true;
}

// Ko'rishlar sonini oshirish
function incrementViews(code) {
  const db = loadDB();
  const movie = db.movies.find(m => m.code === code);
  if (movie) {
    movie.views = (movie.views || 0) + 1;
    saveDB(db);
  }
}

// Statistika
function getStats() {
  const db = loadDB();
  const movies = db.movies || [];
  return {
    totalMovies: movies.length,
    totalViews: movies.reduce((sum, m) => sum + (m.views || 0), 0)
  };
}

module.exports = {
  getAllMovies,
  getMovie,
  addMovie,
  deleteMovie,
  incrementViews,
  getStats
};
