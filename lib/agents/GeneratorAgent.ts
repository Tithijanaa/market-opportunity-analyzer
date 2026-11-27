import { Agent, PipelineContext, AgentResult } from './types';
import { repository } from '../database/repository';
import { gemini } from '../gemini';

interface AppInput {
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

export class GeneratorAgent implements Agent {
  name = 'GeneratorAgent';

  async execute(context: PipelineContext): Promise<AgentResult> {
    const { jobId, country, category, businessType } = context;

    // Fetch opportunities
    const opportunities = await repository.getOpportunities(jobId);

    if (opportunities.length === 0) {
      return {
        status: 'success',
        metrics: { appsCount: 0 }
      };
    }

    const appsToSave: Array<{
      opportunity_id: string;
      name: string;
      mvp_features: string[];
      pricing: any;
      monetization: string;
      roadmap: string[];
      build_time: string;
    }> = [];

    // Process top opportunities (e.g. top 2 highest overall_score) to keep it fast
    const topOpportunities = opportunities.slice(0, 2);

    for (const opportunity of topOpportunities) {
      const problemTitle = opportunity.problem_groups?.title || 'Market Pain Point';
      const problemDesc = opportunity.problem_groups?.description || 'Friction point reported by users.';

      const prompt = `You are an Idea Generator Agent. Create a targeted ${businessType} business or software product to solve the following problem in ${country}:
- Problem Title: ${problemTitle}
- Problem Description: ${problemDesc}
- Calculated Opportunity Score: ${opportunity.overall_score}/100

Generate a highly specific, compelling solution. Provide:
1. "name": A catchy, professional product name (e.g., "SchoolSync", "ClaimShield AI").
2. "mvp_features": A JSON array of 3-4 core features required for the MVP.
3. "pricing": A JSON object showing pricing tiers (e.g., "free", "premium", "enterprise").
4. "monetization": The pricing model description (e.g. "Freemium SaaS subscription with usage limits").
5. "roadmap": A JSON array of 3 key items for the future product roadmap (Q3, Q4, Q1).
6. "build_time": Estimated time to build the MVP (e.g. "4-6 weeks").

Return ONLY a single JSON object (not an array) with keys: "name", "mvp_features", "pricing", "monetization", "roadmap", "build_time". Do not include markdown codeblocks.`;

      const description = `${country} ${category} app idea`;
      
      try {
        const appDetails = await gemini.generateJSON<Omit<AppInput, 'opportunity_id'>>(prompt, description);

        appsToSave.push({
          opportunity_id: opportunity.id,
          name: appDetails.name || 'AI Solution',
          mvp_features: appDetails.mvp_features || [],
          pricing: appDetails.pricing || {},
          monetization: appDetails.monetization || 'SaaS subscription',
          roadmap: appDetails.roadmap || [],
          build_time: appDetails.build_time || '4 weeks',
        });
      } catch (err) {
        console.error(`Failed to generate app idea for opportunity ${opportunity.id}:`, err);
      }
    }

    if (appsToSave.length > 0) {
      await repository.saveApps(jobId, appsToSave);
    }

    return {
      status: 'success',
      metrics: {
        appsCount: appsToSave.length,
      },
    };
  }
}
