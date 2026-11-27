'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Compass, 
  Database, 
  Layers, 
  Lightbulb, 
  RefreshCw, 
  TrendingUp, 
  MapPin, 
  Briefcase, 
  Globe, 
  Calendar, 
  Activity, 
  ChevronRight, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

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

export default function Dashboard() {
  const router = useRouter();
  
  // Form State
  const [country, setCountry] = useState('USA');
  const [category, setCategory] = useState('Healthcare');
  const [businessType, setBusinessType] = useState('SaaS');
  const [timeRange, setTimeRange] = useState('Last 30 Days');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // History State
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);

  // Statistics
  const [stats, setStats] = useState({
    totalJobs: 0,
    topCountry: 'USA',
    topIndustry: 'Healthcare',
    completedJobs: 0
  });

  const countries = ['USA', 'Canada', 'UK', 'Australia', 'Germany', 'UAE', 'India'];
  const industries = ['Healthcare', 'Education', 'Finance', 'D2C', 'Ecommerce', 'Productivity', 'Agriculture', 'Travel', 'Food', 'Logistics'];
  const businessTypes = ['Mobile App', 'SaaS', 'D2C', 'Marketplace', 'AI Tool', 'Service Business', 'Physical Product'];
  const timeRanges = ['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'All Time'];

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs');
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
        
        // Calculate basic stats
        if (data.length > 0) {
          const completed = data.filter((j: Job) => j.status === 'completed').length;
          
          // Find top country
          const countryCounts = data.reduce((acc: any, curr: Job) => {
            acc[curr.country] = (acc[curr.country] || 0) + 1;
            return acc;
          }, {});
          const topCountry = Object.keys(countryCounts).reduce((a, b) => countryCounts[a] > countryCounts[b] ? a : b, 'USA');

          // Find top category
          const catCounts = data.reduce((acc: any, curr: Job) => {
            acc[curr.category] = (acc[curr.category] || 0) + 1;
            return acc;
          }, {});
          const topIndustry = Object.keys(catCounts).reduce((a, b) => catCounts[a] > catCounts[b] ? a : b, 'Healthcare');

          setStats({
            totalJobs: data.length,
            topCountry,
            topIndustry,
            completedJobs: completed
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch historical runs:', err);
    } finally {
      setIsLoadingJobs(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleStartAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country,
          category,
          businessType,
          timeRange
        })
      });

      if (!res.ok) {
        throw new Error('Failed to trigger analysis job.');
      }

      const data = await res.json();
      // Redirect to status tracker page
      router.push(`/jobs/${data.jobId}`);
    } catch (err) {
      console.error(err);
      alert('Error triggering pipeline. Check logs.');
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'failed': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'pending': return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20';
      default: return 'bg-purple-500/10 text-purple-400 border-purple-500/20 animate-pulse';
    }
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-12">
      {/* Header */}
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-400 font-medium tracking-wide uppercase text-sm mb-1">
            <Sparkles className="w-4 h-4" />
            AI-Powered Research Engine
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Opportunity <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">AI</span>
          </h1>
          <p className="text-zinc-400 mt-2 text-lg">
            Discover real problems, analyze competition, and generate SaaS opportunities backed by evidence.
          </p>
        </div>
        <button 
          onClick={fetchJobs}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </header>

      {/* Stats Section */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-zinc-500 text-sm font-medium">Total Research Jobs</p>
            <h3 className="font-display text-3xl font-bold mt-1 text-white">{stats.totalJobs}</h3>
          </div>
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-zinc-500 text-sm font-medium">Top Country Analyzed</p>
            <h3 className="font-display text-3xl font-bold mt-1 text-white">{stats.topCountry}</h3>
          </div>
          <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
            <Globe className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-zinc-500 text-sm font-medium">Top Focus Industry</p>
            <h3 className="font-display text-3xl font-bold mt-1 text-white">{stats.topIndustry}</h3>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-zinc-500 text-sm font-medium">Completed Reports</p>
            <h3 className="font-display text-3xl font-bold mt-1 text-white">{stats.completedJobs}</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <Database className="w-6 h-6" />
          </div>
        </div>
      </section>

      {/* Main Grid: Create Job vs History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Run Analysis Panel */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 rounded-3xl sticky top-8 border-purple-500/15">
            <h2 className="font-display text-2xl font-bold mb-6 text-white flex items-center gap-2">
              <Compass className="w-6 h-6 text-purple-400" />
              Configure Research
            </h2>

            <form onSubmit={handleStartAnalysis} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-zinc-300 mb-2 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-purple-400" />
                  Target Country
                </label>
                <select 
                  value={country} 
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition"
                >
                  {countries.map((c) => <option key={c} value={c} className="bg-zinc-950">{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-300 mb-2 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-purple-400" />
                  Focus Industry
                </label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition"
                >
                  {industries.map((ind) => <option key={ind} value={ind} className="bg-zinc-950">{ind}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-300 mb-2 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-purple-400" />
                  Business Type
                </label>
                <select 
                  value={businessType} 
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition"
                >
                  {businessTypes.map((t) => <option key={t} value={t} className="bg-zinc-950">{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-300 mb-2 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-purple-400" />
                  Time Range
                </label>
                <select 
                  value={timeRange} 
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition"
                >
                  {timeRanges.map((tr) => <option key={tr} value={tr} className="bg-zinc-950">{tr}</option>)}
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 disabled:opacity-50 text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all duration-300 mt-8"
              >
                {isSubmitting ? 'Initializing Job...' : 'Analyze Opportunity'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        {/* History Panel */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 rounded-3xl min-h-[500px]">
            <h2 className="font-display text-2xl font-bold mb-6 text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-purple-400" />
              Previous Reports
            </h2>

            {isLoadingJobs ? (
              <div className="flex flex-col items-center justify-center py-20 text-zinc-500 gap-3">
                <RefreshCw className="w-8 h-8 animate-spin text-purple-500" />
                Loading historical runs...
              </div>
            ) : jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-zinc-500 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                <Database className="w-12 h-12 mb-3 text-zinc-600" />
                <p className="font-medium text-lg">No research jobs found</p>
                <p className="text-sm text-zinc-600 mt-1">Configure parameters on the left to start the pipeline.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <div 
                    key={job.id}
                    onClick={() => router.push(`/jobs/${job.id}`)}
                    className="flex flex-col md:flex-row md:items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-purple-500/30 cursor-pointer transition-all duration-200"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span className="text-xs px-2 py-1 bg-white/5 text-zinc-300 rounded font-medium">{job.country}</span>
                        <span className="text-xs px-2 py-1 bg-white/5 text-zinc-300 rounded font-medium">{job.category}</span>
                        <span className="text-xs px-2 py-1 bg-white/5 text-zinc-300 rounded font-medium">{job.business_type}</span>
                        <span className="text-xs px-2 py-1 bg-white/5 text-zinc-300 rounded font-medium">{job.time_range}</span>
                      </div>
                      
                      <div className="text-xs text-zinc-500">
                        Triggered on {new Date(job.created_at).toLocaleString()}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between md:justify-end gap-4 mt-4 md:mt-0">
                      <span className={`text-xs px-3 py-1.5 rounded-full border font-semibold ${getStatusColor(job.status)}`}>
                        {job.status.replace('_', ' ')}
                      </span>
                      <ChevronRight className="w-5 h-5 text-zinc-500 hidden md:block" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
