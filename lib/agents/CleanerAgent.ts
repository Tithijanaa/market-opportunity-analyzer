import { Agent, PipelineContext, AgentResult } from './types';
import { repository } from '../database/repository';

export class CleanerAgent implements Agent {
  name = 'CleanerAgent';

  async execute(context: PipelineContext): Promise<AgentResult> {
    const { jobId } = context;

    // Fetch raw data
    const rawRecords = await repository.getRawData(jobId);

    const cleanRecords: Array<{ raw_data_id: string; content: string }> = [];
    const seenContents = new Set<string>();

    const spamKeywords = [
      'crypto',
      'backlink',
      'sponsored ad',
      'write my essay',
      'earn $',
      'click link',
      'buy backlinks',
      'trading',
      'essay services',
    ];

    rawRecords.forEach((record) => {
      const content = record.content.trim();
      const contentLower = content.toLowerCase();

      // 1. Remove very short reviews
      if (content.length < 25) {
        return;
      }

      // 2. Remove duplicates
      if (seenContents.has(contentLower)) {
        return;
      }

      // 3. Remove spam & ads
      const isSpam = spamKeywords.some((keyword) => contentLower.includes(keyword));
      if (isSpam) {
        return;
      }

      seenContents.add(contentLower);
      cleanRecords.push({
        raw_data_id: record.id,
        content: content,
      });
    });

    // Save to clean_data
    if (cleanRecords.length > 0) {
      await repository.saveCleanData(jobId, cleanRecords);
    }

    return {
      status: 'success',
      metrics: {
        cleanCount: cleanRecords.length,
      },
    };
  }
}
