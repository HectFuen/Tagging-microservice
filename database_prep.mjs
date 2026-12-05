import { DatabaseSync } from 'node:sqlite';

// Setup database
const db = new DatabaseSync('app.db');

// Setup tables
db.exec('CREATE TABLE IF NOT EXISTS tags (id INTEGER PRIMARY KEY, name TEXT NOT NULL)');
db.exec('CREATE TABLE IF NOT EXISTS record_tags (id INTEGER PRIMARY KEY, tag_id INT NOT NULL, record_id TEXT NOT NULL)'); // join table linking tags to external records by ID

// Load demo data
db.prepare('INSERT INTO tags (id, name) VALUES (?, ?) ON CONFLICT(id) DO NOTHING').run(1, 'Fiction');
db.prepare('INSERT INTO tags (id, name) VALUES (?, ?) ON CONFLICT(id) DO NOTHING').run(2, 'Fantasy');
db.prepare('INSERT INTO record_tags (id, tag_id, record_id) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING').run(1, 1, "mistborn");
db.prepare('INSERT INTO record_tags (id, tag_id, record_id) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING').run(2, 2, "mistborn");

// Prep SQL queries
const getTags = db.prepare(`
  SELECT tags.name
  FROM record_tags
  INNER JOIN tags
  ON record_tags.tag_id = tags.id
  WHERE record_tags.record_id = ?
`);

// Create a new tag
const createTag = db.prepare(`
  INSERT INTO tags (name)
  VALUES (?)
`);

// Attach an existing tag to a record
const attachTag = db.prepare(`
  INSERT INTO record_tags (tag_id, record_id)
  VALUES (?, ?)
`);

// Remove a specific tag from a sticky note
const removeTag = db.prepare(`
  DELETE FROM record_tags
  WHERE record_id = ?
  AND tag_id = (
    SELECT id FROM tags WHERE name = ?
  )
`);

// Remove all tag associations for a deleted note
const removeAllNoteTags = db.prepare(`
  DELETE FROM record_tags
  WHERE record_id = ?
`);

export { 
  db, 
  getTags, 
  createTag, 
  attachTag,
  removeTag,
  removeAllNoteTags
};
