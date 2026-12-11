CREATE TABLE command_receipts (room_id TEXT NOT NULL, request_id TEXT NOT NULL, actor TEXT NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(room_id,request_id));
--> statement-breakpoint
CREATE TABLE broadcast_heartbeats (room_id TEXT NOT NULL, country TEXT NOT NULL, heartbeat INTEGER NOT NULL, PRIMARY KEY(room_id,country));
