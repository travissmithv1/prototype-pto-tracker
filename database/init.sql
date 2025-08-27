CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DROP TABLE IF EXISTS audit_log CASCADE;
DROP TABLE IF EXISTS projected_balances CASCADE;
DROP TABLE IF EXISTS scheduled_time_off CASCADE;
DROP TABLE IF EXISTS pto_configurations CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE pto_configurations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  current_balance DECIMAL(6,2) NOT NULL DEFAULT 0,
  accrual_amount DECIMAL(6,2) NOT NULL DEFAULT 0,
  accrual_frequency VARCHAR(20) NOT NULL DEFAULT 'monthly' CHECK (accrual_frequency IN ('weekly', 'biweekly', 'monthly', 'annually')),
  max_balance DECIMAL(6,2),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE scheduled_time_off (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  hours DECIMAL(5,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'planned' CHECK (status IN ('planned', 'approved', 'taken')),
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE projected_balances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  date DATE NOT NULL,
  projected_balance DECIMAL(6,2) NOT NULL,
  calculated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  table_name VARCHAR(50),
  record_id UUID,
  action VARCHAR(10),
  old_values JSONB,
  new_values JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_pto_configurations_user_id ON pto_configurations(user_id);
CREATE INDEX idx_scheduled_time_off_user_id ON scheduled_time_off(user_id);
CREATE INDEX idx_scheduled_time_off_dates ON scheduled_time_off(start_date, end_date);
CREATE INDEX idx_projected_balances_user_id_date ON projected_balances(user_id, date);
CREATE INDEX idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);

-- Demo user will be created/updated by the backend setup script with correct hash
INSERT INTO users (email, password_hash) VALUES
  ('demo@example.com', 'temp_hash_will_be_replaced')
ON CONFLICT (email) DO NOTHING;

INSERT INTO pto_configurations (user_id, current_balance, accrual_amount, accrual_frequency, max_balance)
SELECT id, 80, 10, 'monthly', 200
FROM users WHERE email = 'demo@example.com';

INSERT INTO scheduled_time_off (user_id, start_date, end_date, hours, status, description)
SELECT id, '2025-09-05', '2025-09-09', 24, 'approved', 'Summer vacation'
FROM users WHERE email = 'demo@example.com';

INSERT INTO scheduled_time_off (user_id, start_date, end_date, hours, status, description)
SELECT id, '2025-11-28', '2025-11-29', 16, 'planned', 'Thanksgiving holiday'
FROM users WHERE email = 'demo@example.com';

INSERT INTO scheduled_time_off (user_id, start_date, end_date, hours, status, description)
SELECT id, '2025-12-23', '2025-12-26', 24, 'planned', 'Christmas break'
FROM users WHERE email = 'demo@example.com';