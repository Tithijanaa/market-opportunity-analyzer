import { Agent, PipelineContext, AgentResult } from './types';
import { repository } from '../database/repository';
import { gemini } from '../gemini';

interface ExtractedProblemInput {
  problem: string;
  who_has_it: string;
  country: string;
  evidence: string;
}

export class ExtractorAgent implements Agent {
  name = 'ExtractorAgent';

  async execute(context: PipelineContext): Promise<AgentResult> {
    const { jobId, country, category } = context;

    // Fetch clean data records
    const cleanRecords = await repository.getCleanData(jobId);
    
    if (cleanRecords.length === 0) {
      return {
        status: 'success',
        metrics: { extractedCount: 0 }
      };
    }

    const recordsText = cleanRecords.map((r, i) => `[Record ${i + 1}]: "${r.content}"`).join('\n\n');

    const prompt = `You are a Problem Extraction Agent. Analyze the following user feedback records from ${country} in ${category}:

${recordsText}

Extract distinct pain points/problems from the text. For each problem, provide:
1. "problem": A concise summary of the core problem.
2. "who_has_it": The specific target audience experiencing this problem.
3. "country": The country where this feedback originated (${country}).
4. "evidence": The exact quote or sentence from the record proving the problem.

Return ONLY a JSON array of objects with the following keys: "problem", "who_has_it", "country", "evidence". Do not include markdown codeblocks.`;

    const description = `${country} ${category} extraction`;
    const problems = await gemini.generateJSON<ExtractedProblemInput[]>(prompt, description);

    // Enforce country on extracted problems if missing
    const formattedProblems = problems.map((p) => ({
      problem: p.problem || 'Unknown pain point',
      who_has_it: p.who_has_it || 'General users',
      country: p.country || country,
      evidence: p.evidence || 'Feedback text',
    }));

    if (formattedProblems.length > 0) {
      await repository.saveExtractedProblems(jobId, formattedProblems);
    }

    return {
      status: 'success',
      metrics: {
        extractedCount: formattedProblems.length,
      },
    };
  }
}
