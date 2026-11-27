import { Agent, PipelineContext, AgentResult } from './types';
import { repository } from '../database/repository';
import { gemini } from '../gemini';

interface OpportunityInput {
  problem_group_id: string;
  demand_score: number;
  competition_score: number;
  difficulty_score: number;
  revenue_score: number;
  overall_score: number;
  reasoning: string;
}

export class OpportunityAgent implements Agent {
  name = 'OpportunityAgent';

  async execute(context: PipelineContext): Promise<AgentResult> {
    const { jobId, country, category } = context;

    // Fetch problem groups
    const groups = await repository.getProblemGroups(jobId);

    if (groups.length === 0) {
      return {
        status: 'success',
        metrics: { opportunitiesCount: 0 }
      };
    }

    const groupsText = groups
      .map((g) => `[Group ID: ${g.id}]:\n- Title: ${g.title}\n- Description: ${g.description}\n- Mentions: ${g.mentions_count}`)
      .join('\n\n');

    const prompt = `You are an Opportunity Agent. Evaluate and score each of the following problem groups to assess if they represent strong business opportunities for a ${context.businessType}.
Analyzed problems in ${country} (${category}):

${groupsText}

For each group, calculate the following scores (0 to 100, where higher is more favorable for the entrepreneur):
1. "demand_score": Based on mention frequency, severity of pain, and urgency of solution.
2. "competition_score": High score means low/weak competition (favorable). Low score means highly saturated market.
3. "difficulty_score": High score means easy/simple to build (favorable). Low score means high complexity, heavy regulations, or deep tech.
4. "revenue_score": High score means high willingness to pay, recurring SaaS value, or strong monetization potential.
5. "overall_score": Weighted average (e.g., 0.3 * Demand + 0.2 * Competition + 0.2 * Difficulty + 0.3 * Revenue).
6. "reasoning": 2-3 sentences explaining exactly why these scores were assigned, pointing to the frequency and nature of the complaints.

Return ONLY a JSON array of objects with the keys: "problem_group_id" (match the input Group ID exactly), "demand_score", "competition_score", "difficulty_score", "revenue_score", "overall_score", "reasoning". Do not include markdown codeblocks.`;

    const description = `${country} ${category} scoring`;
    const opportunities = await gemini.generateJSON<OpportunityInput[]>(prompt, description);

    // Filter out opportunities that don't match active group ids
    const validOpportunities = opportunities
      .filter((o) => groups.some((g) => g.id === o.problem_group_id))
      .map((o) => ({
        problem_group_id: o.problem_group_id,
        demand_score: Math.min(100, Math.max(0, o.demand_score || 50)),
        competition_score: Math.min(100, Math.max(0, o.competition_score || 50)),
        difficulty_score: Math.min(100, Math.max(0, o.difficulty_score || 50)),
        revenue_score: Math.min(100, Math.max(0, o.revenue_score || 50)),
        overall_score: Math.min(100, Math.max(0, o.overall_score || 50)),
        reasoning: o.reasoning || 'Scored based on evidence severity and demand.',
      }));

    if (validOpportunities.length > 0) {
      await repository.saveOpportunities(jobId, validOpportunities);
    }

    return {
      status: 'success',
      metrics: {
        opportunitiesCount: validOpportunities.length,
      },
    };
  }
}
