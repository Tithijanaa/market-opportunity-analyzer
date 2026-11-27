import { Agent, PipelineContext, AgentResult } from './types';
import { repository } from '../database/repository';
import { gemini } from '../gemini';

interface CompetitorInput {
  name: string;
  pricing: string;
  weaknesses: string;
  missing_features: string;
  reviews?: string[];
}

export class CompetitorAgent implements Agent {
  name = 'CompetitorAgent';

  async execute(context: PipelineContext): Promise<AgentResult> {
    const { jobId, country, category } = context;

    // Fetch generated apps
    const apps = await repository.getApps(jobId);

    if (apps.length === 0) {
      return {
        status: 'success',
        metrics: { competitorsCount: 0 }
      };
    }

    const competitorsToSave: Array<{
      app_id: string;
      name: string;
      pricing: string;
      weaknesses: string;
      missing_features: string;
      reviews?: any;
    }> = [];

    for (const app of apps) {
      const prompt = `You are a Competitor Agent. Research and identify 2 primary existing competitors or alternatives for the following product:
- App Name: ${app.name}
- Concept: Solving problem "${app.opportunities?.problem_groups?.title}"
- Core Features: ${app.mvp_features.join(', ')}

For each competitor, provide:
1. "name": Competitor company/app name.
2. "pricing": Their pricing model (e.g. "$49 per appeal" or "Free with limited ads").
3. "weaknesses": Their key user experience or operational weaknesses (e.g. "manual backend process, slow turnaround, high error rate").
4. "missing_features": Essential features our app offers that they lack.
5. "reviews": A JSON array of 1 simulated user review complaining about their service.

Return ONLY a JSON array containing exactly 2 objects with the keys: "name", "pricing", "weaknesses", "missing_features", "reviews". Do not include markdown codeblocks.`;

      const description = `${country} ${category} competitor analysis`;

      try {
        const competitors = await gemini.generateJSON<CompetitorInput[]>(prompt, description);

        competitors.forEach((c) => {
          competitorsToSave.push({
            app_id: app.id,
            name: c.name || 'Incumbent Corp',
            pricing: c.pricing || 'Unknown pricing',
            weaknesses: c.weaknesses || 'Outdated user interface, manual processes.',
            missing_features: c.missing_features || 'No real-time AI automation.',
            reviews: c.reviews || [],
          });
        });
      } catch (err) {
        console.error(`Failed to analyze competitors for app ${app.id}:`, err);
      }
    }

    if (competitorsToSave.length > 0) {
      await repository.saveCompetitors(jobId, competitorsToSave);
    }

    return {
      status: 'success',
      metrics: {
        competitorsCount: competitorsToSave.length,
      },
    };
  }
}
