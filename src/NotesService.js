require('dotenv').config();

const { Pool } = require('pg');

class NotesService {
  constructor() {
    this._pool = new Pool();
  }

  async getNotes(userId) {
    const result = await this._pool.query(
      `SELECT DISTINCT notes.id, notes.title, notes.body, notes.created_at
       FROM notes
       LEFT JOIN collaborations ON collaborations.note_id = notes.id
       WHERE notes.owner = $1 OR collaborations.user_id = $1
       ORDER BY notes.created_at DESC`,
      [userId],
    );

    return result.rows;
  }

  close() {
    return this._pool.end();
  }
}

module.exports = NotesService;
