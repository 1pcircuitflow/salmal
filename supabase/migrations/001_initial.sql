-- ─── Salmal Database Schema ──────────────────────────────────

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Collections ────────────────────────────────────────────

CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '📦',
  purpose_id TEXT,
  purpose_label TEXT,
  purpose_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_collections_user_id ON collections(user_id);

-- ─── Products ───────────────────────────────────────────────

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  collection_id UUID REFERENCES collections(id) ON DELETE SET NULL,
  source_url TEXT NOT NULL,
  source_platform TEXT NOT NULL DEFAULT 'unknown',
  title TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  identified_name TEXT,
  identified_brand TEXT,
  identified_category TEXT,
  status TEXT NOT NULL DEFAULT 'parsing'
    CHECK (status IN ('parsing', 'parsed', 'analyzing', 'complete', 'error')),
  purchased BOOLEAN,  -- null = 미정, true = 샀다, false = 패스
  purchased_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_user_id ON products(user_id);
CREATE INDEX idx_products_collection_id ON products(collection_id);
CREATE INDEX idx_products_status ON products(status);

-- ─── Product Specs ──────────────────────────────────────────

CREATE TABLE product_specs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  icon TEXT NOT NULL DEFAULT '📋',
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  is_positive BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_product_specs_product_id ON product_specs(product_id);

-- ─── Fitness Analyses ───────────────────────────────────────

CREATE TABLE fitness_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  purpose_id TEXT NOT NULL,
  purpose_label TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  grade TEXT NOT NULL CHECK (grade IN ('great', 'ok', 'bad')),
  title TEXT NOT NULL,
  analysis_text TEXT NOT NULL,
  pros TEXT[] NOT NULL DEFAULT '{}',
  cons TEXT[] NOT NULL DEFAULT '{}',
  raw_ai_response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_fitness_analyses_product_id ON fitness_analyses(product_id);

-- ─── Alternatives ───────────────────────────────────────────

CREATE TABLE alternatives (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fitness_analysis_id UUID NOT NULL REFERENCES fitness_analyses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '📦',
  fitness_score INTEGER NOT NULL,
  estimated_used_price INTEGER NOT NULL,
  reason TEXT NOT NULL,
  coupang_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_alternatives_fitness_id ON alternatives(fitness_analysis_id);

-- ─── Price Analyses ─────────────────────────────────────────

CREATE TABLE price_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  listed_price INTEGER NOT NULL,
  fair_price INTEGER NOT NULL,
  new_lowest_price INTEGER NOT NULL DEFAULT 0,
  price_grade TEXT NOT NULL CHECK (price_grade IN ('great', 'ok', 'bad')),
  price_difference INTEGER NOT NULL DEFAULT 0,
  analysis_text TEXT NOT NULL,
  raw_ai_response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_price_analyses_product_id ON price_analyses(product_id);

-- ─── Price References ───────────────────────────────────────

CREATE TABLE price_references (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  price_analysis_id UUID NOT NULL REFERENCES price_analyses(id) ON DELETE CASCADE,
  icon TEXT NOT NULL DEFAULT '🔗',
  label TEXT NOT NULL,
  price_text TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT '',
  url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_price_refs_analysis_id ON price_references(price_analysis_id);

-- ─── Row Level Security ─────────────────────────────────────

ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_specs ENABLE ROW LEVEL SECURITY;
ALTER TABLE fitness_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE alternatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_references ENABLE ROW LEVEL SECURITY;

-- Users can only access their own data
CREATE POLICY "Users can manage own collections"
  ON collections FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own products"
  ON products FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own product specs"
  ON product_specs FOR ALL
  USING (product_id IN (SELECT id FROM products WHERE user_id = auth.uid()));

CREATE POLICY "Users can view own fitness analyses"
  ON fitness_analyses FOR ALL
  USING (product_id IN (SELECT id FROM products WHERE user_id = auth.uid()));

CREATE POLICY "Users can view own alternatives"
  ON alternatives FOR ALL
  USING (fitness_analysis_id IN (
    SELECT fa.id FROM fitness_analyses fa
    JOIN products p ON fa.product_id = p.id
    WHERE p.user_id = auth.uid()
  ));

CREATE POLICY "Users can view own price analyses"
  ON price_analyses FOR ALL
  USING (product_id IN (SELECT id FROM products WHERE user_id = auth.uid()));

CREATE POLICY "Users can view own price references"
  ON price_references FOR ALL
  USING (price_analysis_id IN (
    SELECT pa.id FROM price_analyses pa
    JOIN products p ON pa.product_id = p.id
    WHERE p.user_id = auth.uid()
  ));

-- ─── Updated_at trigger ─────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_collections_updated
  BEFORE UPDATE ON collections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER tr_products_updated
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
