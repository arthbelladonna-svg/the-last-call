
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const databasePath = process.env.DATABASE_PATH || './data/last-call.sqlite';

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

export const db = new Database(databasePath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  coins INTEGER NOT NULL DEFAULT 100,
  tipsy INTEGER NOT NULL DEFAULT 0,
  tipsy_updated INTEGER NOT NULL DEFAULT 0,
  favor INTEGER NOT NULL DEFAULT 0,
  debt INTEGER NOT NULL DEFAULT 0,
  last_daily INTEGER NOT NULL DEFAULT 0,
  last_work INTEGER NOT NULL DEFAULT 0,
  last_steal INTEGER NOT NULL DEFAULT 0,
  protected_until INTEGER NOT NULL DEFAULT 0,
  event_opt_in INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL DEFAULT '',
  vip_until INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE IF NOT EXISTS inventory (
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  item TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (guild_id, user_id, item)
);

CREATE TABLE IF NOT EXISTS guild_state (
  guild_id TEXT PRIMARY KEY,
  mood TEXT NOT NULL,
  mood_day TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS signatures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  creator_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  guild_id TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  data TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS buffs (
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (guild_id, user_id, kind)
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  amount INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
`);

export function user(guildId, userId) {
  db.prepare(`
    INSERT OR IGNORE INTO users (guild_id, user_id)
    VALUES (?, ?)
  `).run(guildId, userId);

  const player = db.prepare(`
    SELECT * FROM users
    WHERE guild_id = ? AND user_id = ?
  `).get(guildId, userId);

  // Automatically reset tipsiness after two hours.
  if (
    player.tipsy_updated &&
    Date.now() - player.tipsy_updated >= 7200000
  ) {
    db.prepare(`
      UPDATE users
      SET tipsy = 0, tipsy_updated = ?
      WHERE guild_id = ? AND user_id = ?
    `).run(Date.now(), guildId, userId);

    player.tipsy = 0;
  }

  return player;
}

export function mood(guildId) {
  const today = new Date().toISOString().slice(0, 10);

  const current = db.prepare(`
    SELECT * FROM guild_state WHERE guild_id = ?
  `).get(guildId);

  if (!current || current.mood_day !== today) {
    const moods = [
      'Generous',
      'Grumpy',
      'Suspicious',
      'Nostalgic'
    ];

    const selected = moods[Math.floor(Math.random() * moods.length)];

    db.prepare(`
      INSERT INTO guild_state (guild_id, mood, mood_day)
      VALUES (?, ?, ?)
      ON CONFLICT(guild_id) DO UPDATE SET
        mood = excluded.mood,
        mood_day = excluded.mood_day
    `).run(guildId, selected, today);

    return selected;
  }

  return current.mood;
}

export function coins(guildId, userId, amount, kind = 'adjustment', note = '') {
  user(guildId, userId);

  db.prepare(`
    UPDATE users
    SET coins = MAX(0, coins + ?)
    WHERE guild_id = ? AND user_id = ?
  `).run(amount, guildId, userId);

  db.prepare(`
    INSERT INTO transactions
    (guild_id, user_id, kind, amount, note, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(guildId, userId, kind, amount, note, Date.now());
}

export function favor(guildId, userId, amount) {
  user(guildId, userId);

  db.prepare(`
    UPDATE users
    SET favor = MAX(0, favor + ?)
    WHERE guild_id = ? AND user_id = ?
  `).run(amount, guildId, userId);
}

export function tipsy(guildId, userId, amount) {
  const player = user(guildId, userId);

  const level = Math.max(
    0,
    Math.min(5, player.tipsy + amount)
  );

  db.prepare(`
    UPDATE users
    SET tipsy = ?, tipsy_updated = ?
    WHERE guild_id = ? AND user_id = ?
  `).run(level, Date.now(), guildId, userId);

  return level;
}

export function itemAdd(guildId, userId, item, quantity = 1) {
  user(guildId, userId);

  db.prepare(`
    INSERT INTO inventory (guild_id, user_id, item, quantity)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(guild_id, user_id, item)
    DO UPDATE SET quantity = quantity + excluded.quantity
  `).run(guildId, userId, item, quantity);
}

export function session(kind, guildId, userId, data, ttl = 120000) {
  const id =
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);

  db.prepare(`
    INSERT INTO sessions
    (id, kind, guild_id, owner_id, data, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    id,
    kind,
    guildId,
    userId,
    JSON.stringify(data),
    Date.now() + ttl
  );

  return id;
}

export function getSession(id) {
  const result = db.prepare(`
    SELECT * FROM sessions WHERE id = ?
  `).get(id);

  if (!result) return null;

  if (result.expires_at <= Date.now()) {
    delSession(id);
    return null;
  }

  return {
    ...result,
    data: JSON.parse(result.data)
  };
}

export function saveSession(id, data) {
  db.prepare(`
    UPDATE sessions
    SET data = ?
    WHERE id = ?
  `).run(JSON.stringify(data), id);
}

export function delSession(id) {
  db.prepare(`
    DELETE FROM sessions WHERE id = ?
  `).run(id);
}

export function buff(guildId, userId, kind, milliseconds) {
  db.prepare(`
    INSERT INTO buffs
    (guild_id, user_id, kind, expires_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(guild_id, user_id, kind)
    DO UPDATE SET expires_at = excluded.expires_at
  `).run(
    guildId,
    userId,
    kind,
    Date.now() + milliseconds
  );
}

export function hasBuff(guildId, userId, kind) {
  const result = db.prepare(`
    SELECT expires_at FROM buffs
    WHERE guild_id = ? AND user_id = ? AND kind = ?
  `).get(guildId, userId, kind);

  if (!result) return false;

  if (result.expires_at <= Date.now()) {
    db.prepare(`
      DELETE FROM buffs
      WHERE guild_id = ? AND user_id = ? AND kind = ?
    `).run(guildId, userId, kind);

    return false;
  }

  return true;
    }
