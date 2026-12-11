CREATE TRIGGER allocation_guard BEFORE INSERT ON memberships WHEN (SELECT json_extract(state,'$.tick') FROM rooms WHERE id=NEW.room_id)>0 BEGIN SELECT RAISE(ABORT,'Cabinet allocation closed'); END;
