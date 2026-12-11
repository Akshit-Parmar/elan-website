CREATE TABLE rooms (id TEXT PRIMARY KEY, owner TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL, updated_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE memberships (room_id TEXT NOT NULL, user_id TEXT NOT NULL, country TEXT NOT NULL, PRIMARY KEY(room_id,user_id), UNIQUE(room_id,country));
--> statement-breakpoint
CREATE TABLE signals (id INTEGER PRIMARY KEY AUTOINCREMENT, room_id TEXT NOT NULL, sender TEXT NOT NULL, recipient TEXT NOT NULL, payload TEXT NOT NULL, created_at INTEGER NOT NULL);
