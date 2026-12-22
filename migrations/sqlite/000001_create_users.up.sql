CREATE TABLE users (
    id VARCHAR(36) NOT NULL PRIMARY KEY DEFAULT (lower(
        hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' ||
        substr(hex(randomblob(2)), 2) || '-' ||
        substr('89ab', (random() & 3) + 1, 1) ||
        substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6))
    )),
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    avatar VARCHAR(500) DEFAULT NULL,
    tenant_id INTEGER DEFAULT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE CHECK (is_active IN (0, 1)),
    can_access_all_tenants BOOLEAN NOT NULL DEFAULT FALSE CHECK (can_access_all_tenants IN (0, 1)),
    is_system_admin BOOLEAN NOT NULL DEFAULT FALSE CHECK (is_system_admin IN (0, 1)),
    preferences TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(preferences)),
    created_at TEXT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TEXT NULL DEFAULT NULL
);
