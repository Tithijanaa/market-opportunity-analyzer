import { Agent, PipelineContext, AgentResult } from './types';
import { repository } from '../database/repository';
import { gemini } from '../gemini';

export class ReporterAgent implements Agent {
  name = 'ReporterAgent';

  async execute(context: PipelineContext): Promise<AgentResult> {
    const { jobId, country, category } = context;

    // Fetch opportunities, apps, and competitors
    const opportunities = await repository.getOpportunities(jobId);
    const apps = await repository.getApps(jobId);
    const competitors = await repository.getCompetitors(jobId);

    if (opportunities.length === 0) {
      return {
        status: 'success',
        metrics: { reportsCount: 0 }
      };
    }

    // Prepare JSON data summarizing all findings for Gemini to format into a clean report
    const summaryData = {
      jobContext: { country, category, timeRange: context.timeRange, businessType: context.businessType },
      opportunities: opportunities.map((o) => ({
        title: o.problem_groups?.title,
        description: o.problem_groups?.description,
        mentions: o.problem_groups?.mentions_count,
        scores: {
          demand: o.demand_score,
          competition: o.competition_score,
          difficulty: o.difficulty_score,
          revenue: o.revenue_score,
          overall: o.overall_score,
        },
        reasoning: o.reasoning,
      })),
      apps: apps.map((a) => ({
        name: a.name,
        concept: a.opportunities?.problem_groups?.title,
        mvpFeatures: a.mvp_features,
        pricing: a.pricing,
        monetization: a.monetization,
        roadmap: a.roadmap,
        buildTime: a.build_time,
        competitors: competitors.filter((c) => c.app_id === a.id).map((c) => ({
          name: c.name,
          pricing: c.pricing,
          weaknesses: c.weaknesses,
          missingFeatures: c.missing_features,
        })),
      })),
    };

    const prompt = `You are a Report Generator Agent. Review the following summarized opportunity analysis findings:

${JSON.stringify(summaryData, null, 2)}

Create a detailed, publication-ready Markdown market opportunity report.
Include:
1. An Executive Summary describing the research scope, top problems found, and highest opportunity scores.
2. A detailed Opportunity Matrix table comparing the Demand, Competition, Build Difficulty, Revenue, and Overall Scores.
3. In-depth analysis of the top app ideas, listing their value proposition, monetization strategy, MVP feature list, pricing structures, and roadmap.
4. Competitor analysis comparing our proposed apps against incumbents, listing pricing and key structural weaknesses.
5. Strategic recommendation for validation (how the user should run manual experiments or pre-sales to test the idea).

Use beautiful markdown formatting with clear headings, bullet points, and tables. Return ONLY the markdown content.`;

    const description = `${country} ${category} report formatting`;
    const markdownContent = await gemini.generateText(prompt, description);

    // Save report to DB
    await repository.saveReport(jobId, markdownContent);

    return {
      status: 'success',
      metrics: {
        reportsCount: 1,
      },
    };
  }
}
