'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  RefreshCw,
  AlertTriangle,
  Play,
  CheckCircle2,
  HelpCircle,
  FileText,
  DollarSign,
  TrendingUp,
  Cpu,
  Bookmark,
  ChevronRight,
  ExternalLink,
  Milestone,
  Shield,
  Layers,
  Sparkles,
  Lightbulb
} from 'lucide-react';

interface Checkpoint {
  step: string;
  status: string;
  data: any;
}

interface Job {
  id: string;
  country: string;
  category: string;
  business_type: string;
  time_range: string;
  status: string;
  error_message: string | null;
  created_at: string;
}

interface Opportunity {
  id: string;
  problem_group_id: string;
  demand_score: number;
  competition_score: number;
  difficulty_score: number;
  revenue_score: number;
  overall_score: number;
  reasoning: string;
  problem_groups: {
    title: string;
    description: string;
    mentions_count: number;
    evidence_summary: string[];
  };
}

interface AppIdea {
  id: string;
  opportunity_id: string;
  name: string;
  mvp_features: string[];
  pricing: any;
  monetization: string;
  roadmap: string[];
  build_time: string;
}

interface Competitor {
  id: string;
  app_id: string;
  name: string;
  pricing: string;
  weaknesses: string;
  missing_features: string;
  reviews?: string[];
}

export default function JobDetails() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [job, setJob] = useState<Job | null>(null);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [apps, setApps] = useState<AppIdea[]>([]);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [report, setReport] = useState<any>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isResuming, setIsResuming] = useState(false);
  const [activeTab, setActiveTab] = useState<'opportunities' | 'report'>('opportunities');
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);

  const pipelineSteps = [
    { key: 'researching', label: 'Research Agent', desc: 'Collects user reviews, posts, & news' },
    { key: 'cleaning', label: 'Cleaner Agent', desc: 'Strips spam, ads, and noise' },
    { key: 'extracting', label: 'Extractor Agent', desc: 'Identifies core pain points' },
    { key: 'grouping', label: 'Grouping Agent', desc: 'Clusters complaints into unified problems' },
    { key: 'scoring', label: 'Opportunity Agent', desc: 'Scores demand, revenue, and difficulty' },
    { key: 'generating_ideas', label: 'Idea Generator', desc: 'Generates product specs and MVP features' },
    { key: 'researching_competitors', label: 'Competitor Agent', desc: 'Analyzes incumbents & pricing' },
    { key: 'reporting', label: 'Report Generator', desc: 'Formats final markdown report' }
  ];

  const fetchJobData = async () => {
    try {
      const res = await fetch(`/api/jobs/${id}`);
      if (!res.ok) throw new Error('Job not found');
      
      const data = await res.json();
      setJob(data.job);
      setCheckpoints(data.checkpoints || []);
      
      if (data.job.status === 'completed') {
        setOpportunities(data.opportunities || []);
        setApps(data.apps || []);
        setCompetitors(data.competitors || []);
        setReport(data.report || null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobData();
  }, [id]);

  // Polling for active jobs
  useEffect(() => {
    if (!job || job.status === 'completed' || job.status === 'failed') return;

    const interval = setInterval(() => {
      fetchJobData();
    }, 2000);

    return () => clearInterval(interval);
  }, [job]);

  const handleResume = async () => {
    setIsResuming(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: id,
          resume: true
        })
      });

      if (res.ok) {
        // Force state update to trigger polling
        setJob((prev) => prev ? { ...prev, status: 'pending' } : null);
      } else {
        alert('Failed to resume job.');
      }
    } catch (err) {
      console.error(err);
      alert('Error resuming job.');
    } finally {
      setIsResuming(false);
    }
  };

  const getStepStatus = (stepKey: string) => {
    if (!job) return 'pending';
    
    // Check if checkpoint completed
    const isCompleted = checkpoints.some(cp => cp.step === stepKey && cp.status === 'completed');
    if (isCompleted) return 'completed';

    // If job status matches step key, it is active
    if (job.status === stepKey) return 'active';
    
    // Check if failed at this step
    const isFailed = checkpoints.some(cp => cp.step === stepKey && cp.status === 'failed');
    if (isFailed || (job.status === 'failed' && checkpoints[checkpoints.length - 1]?.step === stepKey)) {
      return 'failed';
    }

    return 'pending';
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
    if (score >= 70) return 'text-cyan-400 border-cyan-500/30 bg-cyan-500/5';
    if (score >= 50) return 'text-amber-400 border-amber-500/30 bg-amber-500/5';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/5';
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-40 gap-3 text-zinc-500">
        <RefreshCw className="w-8 h-8 animate-spin text-purple-500" />
        Fetching analysis details...
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex-1 max-w-xl mx-auto px-6 py-20 text-center">
        <AlertTriangle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Job Not Found</h2>
        <p className="text-zinc-400 mb-6">The opportunity analysis job you are looking for does not exist.</p>
        <button onClick={() => router.push('/dashboard')} className="px-6 py-3 bg-purple-600 rounded-xl text-white font-medium hover:bg-purple-700 transition">
          Return to Dashboard
        </button>
      </div>
    );
  }

  const isCompleted = job.status === 'completed';
  const isFailed = job.status === 'failed';
  const isRunning = !isCompleted && !isFailed;

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-12">
      {/* Back Button */}
      <button 
        onClick={() => router.push('/dashboard')}
        className="flex items-center gap-2 text-zinc-400 hover:text-white transition mb-8 text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      {/* Header Info */}
      <header className="mb-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-white/5 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <span className="text-xs px-2.5 py-1 bg-white/5 border border-white/10 text-zinc-300 rounded-lg font-semibold uppercase tracking-wider">{job.country}</span>
            <span className="text-xs px-2.5 py-1 bg-white/5 border border-white/10 text-zinc-300 rounded-lg font-semibold uppercase tracking-wider">{job.category}</span>
            <span className="text-xs px-2.5 py-1 bg-white/5 border border-white/10 text-zinc-300 rounded-lg font-semibold uppercase tracking-wider">{job.business_type}</span>
            <span className="text-xs px-2.5 py-1 bg-white/5 border border-white/10 text-zinc-300 rounded-lg font-semibold uppercase tracking-wider">{job.time_range}</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            Job #{job.id.substring(0, 8)}
          </h1>
          <p className="text-xs text-zinc-500 mt-1">Created on {new Date(job.created_at).toLocaleString()}</p>
        </div>

        <div className="flex items-center gap-3">
          {isFailed && (
            <button
              onClick={handleResume}
              disabled={isResuming}
              className="flex items-center gap-2 px-5 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all duration-200"
            >
              <Play className="w-4 h-4" />
              {isResuming ? 'Resuming...' : 'Resume Job'}
            </button>
          )}

          <span className={`text-xs px-4 py-2 border rounded-full font-bold uppercase tracking-wider ${
            isCompleted ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
            isFailed ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
            'bg-purple-500/10 text-purple-400 border-purple-500/20 animate-pulse'
          }`}>
            Status: {job.status.replace('_', ' ')}
          </span>
        </div>
      </header>

      {/* Execution Tracker (Visible when running or failed) */}
      {!isCompleted && (
        <section className="glass-card p-6 md:p-8 rounded-3xl mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl md:text-2xl font-bold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-purple-400" />
              Pipeline Execution Tracker
            </h2>
            {isRunning && (
              <span className="flex items-center gap-1 text-xs text-purple-400 font-medium animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Live Processing
              </span>
            )}
          </div>

          {isFailed && job.error_message && (
            <div className="flex items-start gap-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl mb-8">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-rose-400">Execution Error</h4>
                <p className="text-xs text-rose-300 mt-1">{job.error_message}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pipelineSteps.map((step, idx) => {
              const status = getStepStatus(step.key);
              return (
                <div 
                  key={step.key} 
                  className={`p-5 rounded-2xl border transition-all duration-200 ${
                    status === 'completed' ? 'bg-emerald-500/[0.02] border-emerald-500/10' :
                    status === 'active' ? 'bg-purple-500/[0.04] border-purple-500/30 shadow-md shadow-purple-500/5 scale-[1.02]' :
                    status === 'failed' ? 'bg-rose-500/[0.02] border-rose-500/20' :
                    'bg-white/[0.01] border-white/5 opacity-55'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-zinc-500">STEP 0{idx + 1}</span>
                    {status === 'completed' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                    {status === 'active' && <RefreshCw className="w-5 h-5 text-purple-400 animate-spin" />}
                    {status === 'failed' && <AlertTriangle className="w-5 h-5 text-rose-400" />}
                    {status === 'pending' && <HelpCircle className="w-5 h-5 text-zinc-600" />}
                  </div>
                  <h3 className="font-display font-bold text-white text-base">{step.label}</h3>
                  <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Completed Results View */}
      {isCompleted && (
        <div>
          {/* Tabs */}
          <div className="flex border-b border-white/10 gap-8 mb-8">
            <button
              onClick={() => setActiveTab('opportunities')}
              className={`pb-4 text-base font-bold tracking-tight transition-all relative ${
                activeTab === 'opportunities' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {activeTab === 'opportunities' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-cyan-500" />}
              Opportunity Cards ({opportunities.length})
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`pb-4 text-base font-bold tracking-tight transition-all relative ${
                activeTab === 'report' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {activeTab === 'report' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-cyan-500" />}
              Full Markdown Report
            </button>
          </div>

          {/* TAB 1: Opportunities List */}
          {activeTab === 'opportunities' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* Opportunities Grid List */}
              <div className="lg:col-span-2 space-y-6">
                {opportunities.map((opp) => (
                  <div
                    key={opp.id}
                    onClick={() => setSelectedOpportunity(opp)}
                    className={`glass-card p-6 rounded-3xl cursor-pointer transition-all duration-300 border ${
                      selectedOpportunity?.id === opp.id ? 'border-purple-500/50 shadow-md shadow-purple-500/10' : 'border-white/5'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-[10px] px-2 py-0.5 bg-purple-500/10 text-purple-400 rounded-md font-bold uppercase tracking-wider">Score Favorable</span>
                          <span className="text-[10px] px-2 py-0.5 bg-white/5 text-zinc-400 rounded font-semibold">{opp.problem_groups?.mentions_count} Mentions</span>
                        </div>
                        <h3 className="font-display text-xl font-extrabold text-white leading-tight">
                          {opp.problem_groups?.title}
                        </h3>
                      </div>
                      
                      <div className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl border font-display font-extrabold text-lg shrink-0 ${getScoreColor(opp.overall_score)}`}>
                        {opp.overall_score}
                        <span className="text-[8px] font-bold uppercase tracking-wide text-zinc-500">Overall</span>
                      </div>
                    </div>

                    <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                      {opp.problem_groups?.description}
                    </p>

                    {/* Scores Metrics Breakdown */}
                    <div className="grid grid-cols-4 gap-3">
                      <div className="bg-white/[0.01] border border-white/5 rounded-xl p-2.5 text-center">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase">Demand</div>
                        <div className="text-sm font-extrabold text-white mt-0.5">{opp.demand_score}</div>
                      </div>
                      <div className="bg-white/[0.01] border border-white/5 rounded-xl p-2.5 text-center">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase">Comp</div>
                        <div className="text-sm font-extrabold text-white mt-0.5">{opp.competition_score}</div>
                      </div>
                      <div className="bg-white/[0.01] border border-white/5 rounded-xl p-2.5 text-center">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase">Difficulty</div>
                        <div className="text-sm font-extrabold text-white mt-0.5">{opp.difficulty_score}</div>
                      </div>
                      <div className="bg-white/[0.01] border border-white/5 rounded-xl p-2.5 text-center">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase">Revenue</div>
                        <div className="text-sm font-extrabold text-white mt-0.5">{opp.revenue_score}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1 text-xs text-purple-400 font-bold mt-5">
                      Explore app details & competitors
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Opportunity Detail Slide-out / Side Panel */}
              <div className="lg:col-span-1">
                {selectedOpportunity ? (
                  <div className="glass-card p-6 rounded-3xl sticky top-8 border-purple-500/20">
                    <h3 className="font-display text-2xl font-bold mb-4 text-white">
                      Business Details
                    </h3>

                    {/* Score Reasonings */}
                    <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl mb-6">
                      <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-1">Opportunity Assessment</h4>
                      <p className="text-xs text-zinc-300 leading-relaxed">{selectedOpportunity.reasoning}</p>
                    </div>

                    {/* Evidence Quotes */}
                    <div className="mb-6">
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Extracted Evidence</h4>
                      <div className="space-y-3">
                        {selectedOpportunity.problem_groups?.evidence_summary?.map((evidence, idx) => (
                          <div key={idx} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl text-xs italic text-zinc-400 leading-normal">
                            "{evidence}"
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* App Generation Recommendation */}
                    {apps.find(a => a.opportunity_id === selectedOpportunity.id) ? (() => {
                      const app = apps.find(a => a.opportunity_id === selectedOpportunity.id)!;
                      const appCompetitors = competitors.filter(c => c.app_id === app.id);

                      return (
                        <div className="border-t border-white/5 pt-6 space-y-6">
                          <div>
                            <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-bold uppercase tracking-wider mb-2">
                              <Lightbulb className="w-3.5 h-3.5" /> Generated App Concept
                            </div>
                            <h4 className="text-lg font-extrabold text-white">{app.name}</h4>
                            <p className="text-xs text-zinc-500 mt-1">Estimate Build: <span className="text-zinc-300 font-semibold">{app.build_time}</span></p>
                          </div>

                          {/* MVP Features */}
                          <div>
                            <h5 className="text-xs font-semibold text-zinc-300 mb-2">Core MVP Features</h5>
                            <ul className="space-y-1.5">
                              {app.mvp_features.map((feat, idx) => (
                                <li key={idx} className="flex items-center gap-2 text-xs text-zinc-400">
                                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full shrink-0" />
                                  {feat}
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Pricing & Monetization */}
                          <div>
                            <h5 className="text-xs font-semibold text-zinc-300 mb-2">Monetization: <span className="text-zinc-400 font-normal text-[11px]">{app.monetization}</span></h5>
                            <div className="grid grid-cols-2 gap-3">
                              {Object.entries(app.pricing).map(([tier, desc]: [string, any]) => (
                                <div key={tier} className="p-2.5 bg-white/[0.02] border border-white/5 rounded-xl text-center">
                                  <div className="text-[10px] font-bold text-zinc-500 uppercase">{tier}</div>
                                  <div className="text-[11px] font-semibold text-zinc-300 mt-0.5">{desc}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Roadmap */}
                          <div>
                            <h5 className="text-xs font-semibold text-zinc-300 mb-2">Strategic Roadmap</h5>
                            <ul className="space-y-2">
                              {app.roadmap.map((road, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-xs text-zinc-400 leading-normal">
                                  <Milestone className="w-3.5 h-3.5 text-purple-400 mt-0.5 shrink-0" />
                                  <span>{road}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Competitors */}
                          {appCompetitors.length > 0 && (
                            <div className="border-t border-white/5 pt-6">
                              <h5 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-3">Incumbent Competitors</h5>
                              <div className="space-y-4">
                                {appCompetitors.map((c) => (
                                  <div key={c.id} className="p-3 bg-rose-500/[0.02] border border-rose-500/10 rounded-2xl">
                                    <div className="flex justify-between items-center mb-1">
                                      <h6 className="text-xs font-bold text-white">{c.name}</h6>
                                      <span className="text-[10px] text-zinc-500 font-semibold">{c.pricing}</span>
                                    </div>
                                    <p className="text-[11px] text-zinc-400 mt-1"><strong className="text-rose-400/80">Weakness:</strong> {c.weaknesses}</p>
                                    <p className="text-[11px] text-zinc-400 mt-0.5"><strong className="text-cyan-400/80">We offer:</strong> {c.missing_features}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })() : (
                      <div className="text-xs text-zinc-500 py-6 text-center">
                        App recommendation pending.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="glass-card p-8 rounded-3xl text-center text-zinc-500 sticky top-8">
                    <Bookmark className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                    <p className="font-medium">No opportunity selected</p>
                    <p className="text-xs text-zinc-600 mt-1">Select an opportunity card on the left to see generated app designs, roadmaps, and competitor profiles.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Full Report */}
          {activeTab === 'report' && (
            <div className="glass-card p-6 md:p-10 rounded-3xl">
              {report ? (
                <article className="prose prose-invert max-w-none text-zinc-300 text-sm md:text-base leading-relaxed space-y-6">
                  {report.markdown_content.split('\n').map((line: string, idx: number) => {
                    if (line.startsWith('# ')) {
                      return <h1 key={idx} className="font-display text-3xl font-extrabold text-white border-b border-white/10 pb-4 mt-8">{line.replace('# ', '')}</h1>;
                    }
                    if (line.startsWith('## ')) {
                      return <h2 key={idx} className="font-display text-2xl font-bold text-white mt-6">{line.replace('## ', '')}</h2>;
                    }
                    if (line.startsWith('### ')) {
                      return <h3 key={idx} className="font-display text-xl font-bold text-white mt-4">{line.replace('### ', '')}</h3>;
                    }
                    if (line.startsWith('- ') || line.startsWith('* ')) {
                      return (
                        <div key={idx} className="flex items-start gap-2.5 ml-4">
                          <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 shrink-0" />
                          <span>{line.substring(2)}</span>
                        </div>
                      );
                    }
                    if (line.includes('|')) {
                      // Standard markdown table line. Render simply as paragraph or grid
                      return <div key={idx} className="font-mono text-xs bg-white/[0.01] p-2 border border-white/5 overflow-x-auto rounded">{line}</div>;
                    }
                    return <p key={idx} className="leading-relaxed">{line}</p>;
                  })}
                </article>
              ) : (
                <div className="text-center py-20 text-zinc-500">
                  <FileText className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                  <p className="font-medium">No report generated</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
