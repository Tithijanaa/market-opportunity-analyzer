import { supabase } from '../supabase';

export interface Job {
  id: string;
  country: string;
  category: string;
  business_type: string;
  time_range: string;
  status: 'pending' | 'researching' | 'cleaning' | 'extracting' | 'grouping' | 'scoring' | 'generating_ideas' | 'researching_competitors' | 'reporting' | 'completed' | 'failed';
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface Checkpoint {
  id: string;
  job_id: string;
  step: string;
  status: string;
  data: any;
  created_at: string;
}

export interface ProblemGroup {
  id: string;
  job_id: string;
  title: string;
  description: string;
  country: string;
  mentions_count: number;
  evidence_summary: string[];
}

export interface Opportunity {
  id: string;
  job_id: string;
  problem_group_id: string;
  demand_score: number;
  competition_score: number;
  difficulty_score: number;
  revenue_score: number;
  overall_score: number;
  reasoning: string;
}

export interface AppIdea {
  id: string;
  job_id: string;
  opportunity_id: string;
  name: string;
  mvp_features: string[];
  pricing: {
    free?: string;
    premium?: string;
    enterprise?: string;
    [key: string]: any;
  };
  monetization: string;
  roadmap: string[];
  build_time: string;
}

export interface Competitor {
  id: string;
  job_id: string;
  app_id: string;
  name: string;
  pricing: string;
  weaknesses: string;
  missing_features: string;
  reviews: any;
}

export const repository = {
  async createJob(params: {
    country: string;
    category: string;
    business_type: string;
    time_range: string;
  }): Promise<Job> {
    const { data, error } = await supabase
      .from('analysis_jobs')
      .insert({
        country: params.country,
        category: params.category,
        business_type: params.business_type,
        time_range: params.time_range,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    return data as Job;
  },

  async updateJobStatus(
    jobId: string,
    status: Job['status'],
    errorMessage: string | null = null
  ): Promise<Job> {
    const { data, error } = await supabase
      .from('analysis_jobs')
      .update({
        status,
        error_message: errorMessage,
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId)
      .select()
      .single();

    if (error) throw error;
    return data as Job;
  },

  async getJob(jobId: string): Promise<Job | null> {
    const { data, error } = await supabase
      .from('analysis_jobs')
      .select()
      .eq('id', jobId)
      .maybeSingle();

    if (error) throw error;
    return data as Job | null;
  },

  async getJobs(): Promise<Job[]> {
    const { data, error } = await supabase
      .from('analysis_jobs')
      .select()
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Job[];
  },

  async getJobCheckpoints(jobId: string): Promise<Checkpoint[]> {
    const { data, error } = await supabase
      .from('job_checkpoints')
      .select()
      .eq('job_id', jobId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data as Checkpoint[];
  },

  async saveCheckpoint(
    jobId: string,
    step: string,
    status: 'completed' | 'failed',
    data: any = null
  ): Promise<Checkpoint> {
    const { data: checkpoint, error } = await supabase
      .from('job_checkpoints')
      .insert({
        job_id: jobId,
        step,
        status,
        data,
      })
      .select()
      .single();

    if (error) throw error;
    return checkpoint as Checkpoint;
  },

  async saveRawData(
    jobId: string,
    records: Array<{ source: string; content: string; author?: string }>
  ): Promise<void> {
    const rows = records.map((r) => ({
      job_id: jobId,
      source: r.source,
      content: r.content,
      author: r.author || null,
    }));

    const { error } = await supabase.from('raw_data').insert(rows);
    if (error) throw error;
  },

  async getRawData(jobId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('raw_data')
      .select()
      .eq('job_id', jobId);

    if (error) throw error;
    return data;
  },

  async saveCleanData(
    jobId: string,
    records: Array<{ raw_data_id: string | null; content: string }>
  ): Promise<void> {
    const rows = records.map((r) => ({
      job_id: jobId,
      raw_data_id: r.raw_data_id,
      content: r.content,
    }));

    const { error } = await supabase.from('clean_data').insert(rows);
    if (error) throw error;
  },

  async getCleanData(jobId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('clean_data')
      .select()
      .eq('job_id', jobId);

    if (error) throw error;
    return data;
  },

  async saveExtractedProblems(
    jobId: string,
    problems: Array<{ problem: string; who_has_it: string; country: string; evidence: string }>
  ): Promise<void> {
    const rows = problems.map((p) => ({
      job_id: jobId,
      problem: p.problem,
      who_has_it: p.who_has_it,
      country: p.country,
      evidence: p.evidence,
    }));

    const { error } = await supabase.from('extracted_problems').insert(rows);
    if (error) throw error;
  },

  async getExtractedProblems(jobId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('extracted_problems')
      .select()
      .eq('job_id', jobId);

    if (error) throw error;
    return data;
  },

  async saveProblemGroups(
    jobId: string,
    groups: Array<{ title: string; description: string; country: string; mentions_count: number; evidence_summary: string[] }>
  ): Promise<ProblemGroup[]> {
    const rows = groups.map((g) => ({
      job_id: jobId,
      title: g.title,
      description: g.description,
      country: g.country,
      mentions_count: g.mentions_count,
      evidence_summary: g.evidence_summary,
    }));

    const { data, error } = await supabase
      .from('problem_groups')
      .insert(rows)
      .select();

    if (error) throw error;
    return data as ProblemGroup[];
  },

  async getProblemGroups(jobId: string): Promise<ProblemGroup[]> {
    const { data, error } = await supabase
      .from('problem_groups')
      .select()
      .eq('job_id', jobId)
      .order('mentions_count', { ascending: false });

    if (error) throw error;
    return data as ProblemGroup[];
  },

  async saveOpportunities(
    jobId: string,
    opportunities: Array<{
      problem_group_id: string;
      demand_score: number;
      competition_score: number;
      difficulty_score: number;
      revenue_score: number;
      overall_score: number;
      reasoning: string;
    }>
  ): Promise<Opportunity[]> {
    const rows = opportunities.map((o) => ({
      job_id: jobId,
      problem_group_id: o.problem_group_id,
      demand_score: o.demand_score,
      competition_score: o.competition_score,
      difficulty_score: o.difficulty_score,
      revenue_score: o.revenue_score,
      overall_score: o.overall_score,
      reasoning: o.reasoning,
    }));

    const { data, error } = await supabase
      .from('opportunities')
      .insert(rows)
      .select();

    if (error) throw error;
    return data as Opportunity[];
  },

  async getOpportunities(jobId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('opportunities')
      .select('*, problem_groups(*)')
      .eq('job_id', jobId)
      .order('overall_score', { ascending: false });

    if (error) throw error;
    return data;
  },

  async saveApps(
    jobId: string,
    apps: Array<{
      opportunity_id: string;
      name: string;
      mvp_features: string[];
      pricing: any;
      monetization: string;
      roadmap: string[];
      build_time: string;
    }>
  ): Promise<AppIdea[]> {
    const rows = apps.map((a) => ({
      job_id: jobId,
      opportunity_id: a.opportunity_id,
      name: a.name,
      mvp_features: a.mvp_features,
      pricing: a.pricing,
      monetization: a.monetization,
      roadmap: a.roadmap,
      build_time: a.build_time,
    }));

    const { data, error } = await supabase
      .from('apps')
      .insert(rows)
      .select();

    if (error) throw error;
    return data as AppIdea[];
  },

  async getApps(jobId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('apps')
      .select('*, opportunities(*, problem_groups(*))')
      .eq('job_id', jobId);

    if (error) throw error;
    return data;
  },

  async saveCompetitors(
    jobId: string,
    competitors: Array<{
      app_id: string;
      name: string;
      pricing: string;
      weaknesses: string;
      missing_features: string;
      reviews?: any;
    }>
  ): Promise<void> {
    const rows = competitors.map((c) => ({
      job_id: jobId,
      app_id: c.app_id,
      name: c.name,
      pricing: c.pricing,
      weaknesses: c.weaknesses,
      missing_features: c.missing_features,
      reviews: c.reviews || null,
    }));

    const { error } = await supabase.from('competitors').insert(rows);
    if (error) throw error;
  },

  async getCompetitors(jobId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('competitors')
      .select()
      .eq('job_id', jobId);

    if (error) throw error;
    return data;
  },

  async saveReport(jobId: string, markdownContent: string): Promise<void> {
    const { error } = await supabase.from('reports').insert({
      job_id: jobId,
      markdown_content: markdownContent,
    });
    if (error) throw error;
  },

  async getReport(jobId: string): Promise<any | null> {
    const { data, error } = await supabase
      .from('reports')
      .select()
      .eq('job_id', jobId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },
};
