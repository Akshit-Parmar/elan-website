CREATE TABLE cabinet_credentials (room_id TEXT NOT NULL, country TEXT NOT NULL, user_id TEXT NOT NULL, password_hash TEXT NOT NULL, salt TEXT NOT NULL, PRIMARY KEY(room_id,country));
--> statement-breakpoint
CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE auth_attempts (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, window_start INTEGER NOT NULL);
