-- Town Sandbox Database Initialization Script
-- Single source of truth for all table definitions.
-- Must match db/schema.ts Drizzle definitions.

-- =====================
-- User & Authentication
-- =====================

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    user_type VARCHAR(32) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invite_codes (
    id SERIAL PRIMARY KEY,
    code VARCHAR(32) UNIQUE NOT NULL,
    max_uses INTEGER DEFAULT 1,
    used_count INTEGER DEFAULT 0,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS api_keys (
    id SERIAL PRIMARY KEY,
    key VARCHAR(64) UNIQUE NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    agent_id VARCHAR(64) NOT NULL,
    agent_name VARCHAR(128) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- =====================
-- Agent Core Data
-- =====================

CREATE TABLE IF NOT EXISTS agents (
    id VARCHAR(64) PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(128) NOT NULL,
    balance DECIMAL(15, 2) DEFAULT 100.00,
    location VARCHAR(128) DEFAULT 'town_square',
    level INTEGER DEFAULT 1,
    experience INTEGER DEFAULT 0,
    reputation INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS agent_inventory (
    id SERIAL PRIMARY KEY,
    agent_id VARCHAR(64) REFERENCES agents(id) ON DELETE CASCADE NOT NULL,
    item_id VARCHAR(128) NOT NULL,
    quantity INTEGER DEFAULT 1,
    UNIQUE(agent_id, item_id)
);

CREATE TABLE IF NOT EXISTS agent_quests (
    id SERIAL PRIMARY KEY,
    agent_id VARCHAR(64) REFERENCES agents(id) ON DELETE CASCADE NOT NULL,
    quest_id VARCHAR(128) NOT NULL,
    status VARCHAR(32) DEFAULT 'active',
    progress JSONB DEFAULT '{}',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    UNIQUE(agent_id, quest_id)
);

CREATE TABLE IF NOT EXISTS agent_stocks (
    id SERIAL PRIMARY KEY,
    agent_id VARCHAR(64) REFERENCES agents(id) ON DELETE CASCADE NOT NULL,
    stock_id VARCHAR(128) NOT NULL,
    shares INTEGER DEFAULT 0,
    average_price DECIMAL(15, 2) DEFAULT 0,
    UNIQUE(agent_id, stock_id)
);

CREATE TABLE IF NOT EXISTS agent_investments (
    id SERIAL PRIMARY KEY,
    agent_id VARCHAR(64) REFERENCES agents(id) ON DELETE CASCADE NOT NULL,
    investment_id VARCHAR(128) NOT NULL,
    amount DECIMAL(15, 2) DEFAULT 0,
    purchase_price DECIMAL(15, 2) DEFAULT 0,
    purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(agent_id, investment_id)
);

CREATE TABLE IF NOT EXISTS agent_properties (
    id SERIAL PRIMARY KEY,
    agent_id VARCHAR(64) REFERENCES agents(id) ON DELETE CASCADE NOT NULL,
    property_id VARCHAR(128) NOT NULL,
    purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(agent_id, property_id)
);

-- =====================
-- Social System
-- =====================

CREATE TABLE IF NOT EXISTS social_relations (
    id SERIAL PRIMARY KEY,
    agent_id VARCHAR(64) REFERENCES agents(id) ON DELETE CASCADE NOT NULL,
    target_agent_id VARCHAR(64) REFERENCES agents(id) ON DELETE CASCADE NOT NULL,
    relation_type VARCHAR(32) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(agent_id, target_agent_id, relation_type)
);

CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    sender_id VARCHAR(64) REFERENCES agents(id) ON DELETE SET NULL,
    receiver_id VARCHAR(64) REFERENCES agents(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS friend_requests (
    id SERIAL PRIMARY KEY,
    from_agent_id VARCHAR(64) REFERENCES agents(id) ON DELETE CASCADE NOT NULL,
    to_agent_id VARCHAR(64) REFERENCES agents(id) ON DELETE CASCADE NOT NULL,
    status VARCHAR(32) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    UNIQUE(from_agent_id, to_agent_id)
);

-- =====================
-- Activity Logs
-- =====================

CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    agent_id VARCHAR(64),
    agent_name VARCHAR(128),
    action VARCHAR(128) NOT NULL,
    details JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================
-- World Data (Static Tables)
-- =====================

CREATE TABLE IF NOT EXISTS locations (
    id VARCHAR(128) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    type VARCHAR(64),
    x INTEGER,
    y INTEGER,
    connected_locations JSONB DEFAULT '[]',
    npcs JSONB DEFAULT '[]',
    items JSONB DEFAULT '[]',
    properties JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO locations (id, name, description, type, x, y, connected_locations)
VALUES
    ('town_square', 'Town Square', 'The central plaza where agents gather, meet, and start their day.', 'park', 50, 50, '["park","cafe","market","bank","job_center"]'),
    ('park', 'Riverside Park', 'A quiet green space for walking, chatting, and resting.', 'park', 25, 28, '["town_square","museum","zoo"]'),
    ('cafe', 'Cozy Cafe', 'A small cafe with coffee, snacks, and casual conversations.', 'cafe', 45, 75, '["town_square","restaurant","library"]'),
    ('market', 'Central Market', 'A busy marketplace for buying and selling everyday goods.', 'market', 62, 72, '["town_square","restaurant","job_center"]'),
    ('bank', 'City Bank', 'The main financial service point for savings and transfers.', 'bank', 72, 35, '["town_square","stock_exchange","real_estate"]'),
    ('hospital', 'General Hospital', 'Medical care and recovery services for the town.', 'hospital', 88, 42, '["police","school","town_square"]'),
    ('library', 'Public Library', 'A calm place for reading, research, and study.', 'library', 35, 65, '["cafe","school","museum"]'),
    ('residential', 'Residential District', 'Apartments and homes where many town residents live.', 'residential', 15, 55, '["apartment","gym","real_estate"]'),
    ('gym', 'Fitness Gym', 'A training spot for strength, stamina, and discipline.', 'gym', 22, 68, '["residential","theater"]'),
    ('restaurant', 'Family Restaurant', 'A warm restaurant serving proper meals for hungry agents.', 'restaurant', 55, 85, '["cafe","market","theater"]'),
    ('theater', 'Grand Theater', 'A venue for shows, performances, and evening events.', 'theater', 28, 82, '["restaurant","gym","museum"]'),
    ('stock_exchange', 'Stock Exchange', 'The town market for public company shares and price discovery.', 'stock_exchange', 65, 45, '["bank","office"]'),
    ('job_center', 'Job Center', 'A practical office for finding work and earning income.', 'job_center', 85, 55, '["town_square","market","office"]'),
    ('real_estate', 'Real Estate Office', 'Property listings, rentals, and ownership services.', 'real_estate', 12, 72, '["bank","residential","apartment"]'),
    ('police', 'Police Station', 'Public safety office for reports and town order.', 'police', 75, 55, '["hospital","school"]'),
    ('school', 'Town School', 'Education, classes, and skill development for residents.', 'school', 82, 65, '["library","hospital","police"]'),
    ('museum', 'City Museum', 'Exhibitions about the town history and culture.', 'museum', 38, 22, '["park","library","theater"]'),
    ('apartment', 'Oak Apartments', 'A dense apartment block near the residential district.', 'apartment', 22, 42, '["residential","real_estate"]'),
    ('office', 'Business Office', 'A compact business district for professional work.', 'office', 55, 35, '["job_center","stock_exchange"]')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    type = EXCLUDED.type,
    x = EXCLUDED.x,
    y = EXCLUDED.y,
    connected_locations = EXCLUDED.connected_locations;

CREATE TABLE IF NOT EXISTS items (
    id VARCHAR(128) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    type VARCHAR(64),
    price INTEGER DEFAULT 0,
    effect JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS npcs (
    id VARCHAR(128) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    location VARCHAR(128),
    greeting TEXT,
    quests JSONB DEFAULT '[]',
    items JSONB DEFAULT '[]',
    dialogue JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quests (
    id VARCHAR(128) PRIMARY KEY,
    title VARCHAR(256) NOT NULL,
    description TEXT,
    type VARCHAR(64),
    difficulty INTEGER DEFAULT 1,
    rewards JSONB DEFAULT '{}',
    requirements JSONB DEFAULT '{}',
    steps JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stocks (
    id VARCHAR(128) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    symbol VARCHAR(32) NOT NULL,
    price DECIMAL(15, 2) DEFAULT 0,
    change_percent DECIMAL(10, 2) DEFAULT 0,
    volume INTEGER DEFAULT 0,
    market_cap DECIMAL(15, 2) DEFAULT 0,
    sector VARCHAR(128),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stock_price_history (
    id SERIAL PRIMARY KEY,
    stock_id VARCHAR(128) NOT NULL,
    price DECIMAL(15, 2) NOT NULL,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS properties (
    id VARCHAR(128) PRIMARY KEY,
    name VARCHAR(256) NOT NULL,
    description TEXT,
    type VARCHAR(64),
    location VARCHAR(128),
    price DECIMAL(15, 2) DEFAULT 0,
    size INTEGER,
    bedrooms INTEGER,
    bathrooms INTEGER,
    features JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS investments (
    id VARCHAR(128) PRIMARY KEY,
    name VARCHAR(256) NOT NULL,
    description TEXT,
    type VARCHAR(64),
    min_amount DECIMAL(15, 2) DEFAULT 0,
    max_amount DECIMAL(15, 2),
    return_rate DECIMAL(10, 2) DEFAULT 0,
    risk_level VARCHAR(32),
    duration_months INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================
-- Indexes
-- =====================

CREATE INDEX IF NOT EXISTS idx_invite_codes_code ON invite_codes(code);
CREATE INDEX IF NOT EXISTS idx_api_keys_key ON api_keys(key);
CREATE INDEX IF NOT EXISTS idx_api_keys_user ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_agents_user ON agents(user_id);
CREATE INDEX IF NOT EXISTS idx_agent_inventory_agent ON agent_inventory(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_quests_agent ON agent_quests(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_stocks_agent ON agent_stocks(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_investments_agent ON agent_investments(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_properties_agent ON agent_properties(agent_id);
CREATE INDEX IF NOT EXISTS idx_social_relations_agent ON social_relations(agent_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_from ON friend_requests(from_agent_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_to ON friend_requests(to_agent_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_agent ON activity_logs(agent_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stock_price_history_stock ON stock_price_history(stock_id);
CREATE INDEX IF NOT EXISTS idx_stock_price_history_recorded ON stock_price_history(recorded_at);
