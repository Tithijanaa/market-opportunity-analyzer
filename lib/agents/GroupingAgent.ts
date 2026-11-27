import { Agent, PipelineContext, AgentResult } from './types';
import { repository, ProblemGroup } from '../database/repository';
import { gemini } from '../gemini';

interface GroupedProblemInput {
  title: string;
  description: string;
  country: string;
  mentions_count: number;
  evidence_summary: string[];
}

export class GroupingAgent implements Agent {
  name = 'GroupingAgent';

  async execute(context: PipelineContext): Promise<AgentResult> {
    const { jobId, country, category } = context;

    // Fetch individual extracted problems
    const extractedProblems = await repository.getExtractedProblems(jobId);

    if (extractedProblems.length === 0) {
      return {
        status: 'success',
        metrics: { groupedCount: 0 }
      };
    }

    const listText = extractedProblems
      .map((p, i) => `[Problem ${i + 1}]:\n- Problem: ${p.problem}\n- Who: ${p.who_has_it}\n- Evidence: ${p.evidence}`)
      .join('\n\n');

    const prompt = `You are a Grouping Agent. Your job is to consolidate a list of individual complaints into distinct problem groups.
Analyze the following extracted problems from ${country} in ${category}:

${listText}

Group similar complaints together to discover the top distinct problems. For each group:
1. "title": A clear, professional name for this problem category (e.g., "Complex Health Insurance Claim Appeal Workflows").
2. "description": A paragraph describing the root cause, friction points, and user impact.
3. "country": "${country}".
4. "mentions_count": Estimate how many of the source complaints relate to this problem (integer).
5. "evidence_summary": A JSON array containing 1 or 2 direct quotes/evidence from the inputs.

Return ONLY a JSON array of objects with keys: "title", "description", "country", "mentions_count", "evidence_summary". Do not include markdown codeblocks.`;

    const description = `${country} ${category} grouping`;
    const groups = await gemini.generateJSON<GroupedProblemInput[]>(prompt, description);

    // Save to problem_groups
    const savedGroups = await repository.saveProblemGroups(jobId, groups);

    return {
      status: 'success',
      metrics: {
        groupedCount: savedGroups.length,
      },
    };
  }
}
