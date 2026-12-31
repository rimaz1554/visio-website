-- Schema extracted from the deployed VISIO App.java initialization.
-- No live records or credentials are included.
CREATE TABLE IF NOT EXISTS customer (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(254) UNIQUE NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    password_hash VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS session_record (
    token_hash CHAR(64) PRIMARY KEY,
    kind VARCHAR(12) NOT NULL,
    account_json JSON NOT NULL,
    workspace JSON NULL,
    expires_at TIMESTAMP NOT NULL,
    INDEX (expires_at)
);

CREATE TABLE IF NOT EXISTS pilot_staff (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(254) UNIQUE NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    branch_id VARCHAR(100) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    workspace JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public_demo (
    id INT PRIMARY KEY,
    branches JSON NOT NULL
);
