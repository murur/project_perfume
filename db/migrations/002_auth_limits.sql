CREATE TABLE sillage.login_attempts (
    email_hash text PRIMARY KEY,
    attempt_count integer NOT NULL CHECK (attempt_count > 0),
    window_started_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX login_attempts_window_idx
    ON sillage.login_attempts (window_started_at);

REVOKE ALL ON sillage.login_attempts FROM PUBLIC;
