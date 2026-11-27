-- Create analysis_jobs table to track the runs
CREATE TABLE IF NOT EXISTS analysis_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    country TEXT NOT NULL,
    category TEXT NOT NULL,
    business_type TEXT NOT NULL,
    time_range TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'researching', 'cleaning', 'extracting', 'grouping', 'scoring', 'generating_ideas', 'researching_competitors', 'reporting', 'completed', 'failed')),
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create job_checkpoints table to store progress state
CREATE TABLE IF NOT EXISTS job_checkpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES analysis_jobs(id) ON DELETE CASCADE NOT NULL,
    step TEXT NOT NULL,
    status TEXT NOT NULL,
    data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create raw_data table for collected raw reviews/posts
CREATE TABLE IF NOT EXISTS raw_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES analysis_jobs(id) ON DELETE CASCADE NOT NULL,
    source TEXT NOT NULL,
    content TEXT NOT NULL,
    author TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create clean_data table for processed and filtered posts
CREATE TABLE IF NOT EXISTS clean_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES analysis_jobs(id) ON DELETE CASCADE NOT NULL,
    raw_data_id UUID REFERENCES raw_data(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    cleaned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create extracted_problems table for individual pain points found
CREATE TABLE IF NOT EXISTS extracted_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES analysis_jobs(id) ON DELETE CASCADE NOT NULL,
    problem TEXT NOT NULL,
    who_has_it TEXT NOT NULL,
    country TEXT NOT NULL,
    evidence TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create problem_groups table for consolidated pain points
CREATE TABLE IF NOT EXISTS problem_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES analysis_jobs(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    country TEXT NOT NULL,
    mentions_count INTEGER DEFAULT 1 NOT NULL,
    evidence_summary JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create opportunities table for transparently scored groups
CREATE TABLE IF NOT EXISTS opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES analysis_jobs(id) ON DELETE CASCADE NOT NULL,
    problem_group_id UUID REFERENCES problem_groups(id) ON DELETE CASCADE NOT NULL,
    demand_score INTEGER NOT NULL CHECK (demand_score >= 0 AND demand_score <= 100),
    competition_score INTEGER NOT NULL CHECK (competition_score >= 0 AND competition_score <= 100),
    difficulty_score INTEGER NOT NULL CHECK (difficulty_score >= 0 AND difficulty_score <= 100),
    revenue_score INTEGER NOT NULL CHECK (revenue_score >= 0 AND revenue_score <= 100),
    overall_score INTEGER NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
    reasoning TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create apps table for generated solutions
CREATE TABLE IF NOT EXISTS apps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES analysis_jobs(id) ON DELETE CASCADE NOT NULL,
    opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    mvp_features JSONB NOT NULL,
    pricing JSONB NOT NULL,
    monetization TEXT NOT NULL,
    roadmap JSONB NOT NULL,
    build_time TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create competitors table for details on market incumbents
CREATE TABLE IF NOT EXISTS competitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES analysis_jobs(id) ON DELETE CASCADE NOT NULL,
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    pricing TEXT NOT NULL,
    weaknesses TEXT NOT NULL,
    missing_features TEXT NOT NULL,
    reviews JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create reports table for compiled outputs
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES analysis_jobs(id) ON DELETE CASCADE NOT NULL,
    markdown_content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indices for performance
CREATE INDEX IF NOT EXISTS idx_job_checkpoints_job_id ON job_checkpoints(job_id);
CREATE INDEX IF NOT EXISTS idx_raw_data_job_id ON raw_data(job_id);
CREATE INDEX IF NOT EXISTS idx_clean_data_job_id ON clean_data(job_id);
CREATE INDEX IF NOT EXISTS idx_extracted_problems_job_id ON extracted_problems(job_id);
CREATE INDEX IF NOT EXISTS idx_problem_groups_job_id ON problem_groups(job_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_job_id ON opportunities(job_id);
CREATE INDEX IF NOT EXISTS idx_apps_job_id ON apps(job_id);
CREATE INDEX IF NOT EXISTS idx_competitors_job_id ON competitors(job_id);
CREATE INDEX IF NOT EXISTS idx_reports_job_id ON reports(job_id);

-- Enable RLS for all tables
ALTER TABLE analysis_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_checkpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE raw_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE clean_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE extracted_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE problem_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Allow public read/write access for simplicity in development
CREATE POLICY "Allow public select for analysis_jobs" ON analysis_jobs FOR SELECT USING (true);
CREATE POLICY "Allow public insert for analysis_jobs" ON analysis_jobs FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update for analysis_jobs" ON analysis_jobs FOR UPDATE USING (true);

CREATE POLICY "Allow public select for job_checkpoints" ON job_checkpoints FOR SELECT USING (true);
CREATE POLICY "Allow public insert for job_checkpoints" ON job_checkpoints FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public select for raw_data" ON raw_data FOR SELECT USING (true);
CREATE POLICY "Allow public insert for raw_data" ON raw_data FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public select for clean_data" ON clean_data FOR SELECT USING (true);
CREATE POLICY "Allow public insert for clean_data" ON clean_data FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public select for extracted_problems" ON extracted_problems FOR SELECT USING (true);
CREATE POLICY "Allow public insert for extracted_problems" ON extracted_problems FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public select for problem_groups" ON problem_groups FOR SELECT USING (true);
CREATE POLICY "Allow public insert for problem_groups" ON problem_groups FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public select for opportunities" ON opportunities FOR SELECT USING (true);
CREATE POLICY "Allow public insert for opportunities" ON opportunities FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public select for apps" ON apps FOR SELECT USING (true);
CREATE POLICY "Allow public insert for apps" ON apps FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public select for competitors" ON competitors FOR SELECT USING (true);
CREATE POLICY "Allow public insert for competitors" ON competitors FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public select for reports" ON reports FOR SELECT USING (true);
CREATE POLICY "Allow public insert for reports" ON reports FOR INSERT WITH CHECK (true);
