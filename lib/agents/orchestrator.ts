import { PipelineContext } from './types';
import { repository } from '../database/repository';
import { AgentFactory } from './factory';

export async function runPipeline(jobId: string): Promise<void> {
  const job = await repository.getJob(jobId);
  if (!job) {
    throw new Error(`Job ${jobId} not found in database.`);
  }

  const context: PipelineContext = {
    jobId,
    country: job.country,
    category: job.category,
    businessType: job.business_type,
    timeRange: job.time_range,
  };

  const steps = [
    { key: 'researching', agentType: 'research' },
    { key: 'cleaning', agentType: 'cleaner' },
    { key: 'extracting', agentType: 'extractor' },
    { key: 'grouping', agentType: 'grouping' },
    { key: 'scoring', agentType: 'opportunity' },
    { key: 'generating_ideas', agentType: 'generator' },
    { key: 'researching_competitors', agentType: 'competitor' },
    { key: 'reporting', agentType: 'reporter' },
  ];

  // Retrieve existing checkpoints to allow resuming
  const checkpoints = await repository.getJobCheckpoints(jobId);
  const completedSteps = new Set(
    checkpoints.filter((cp) => cp.status === 'completed').map((cp) => cp.step)
  );

  try {
    for (const step of steps) {
      if (completedSteps.has(step.key)) {
        console.log(`Job ${jobId}: Skipping step "${step.key}" (already completed)`);
        continue;
      }

      console.log(`Job ${jobId}: Running step "${step.key}"`);
      // Update DB job status to the current running step
      await repository.updateJobStatus(jobId, step.key as any);

      // Create and execute agent
      const agent = AgentFactory.create(step.agentType);
      const result = await agent.execute(context);

      if (result.status === 'failed') {
        throw new Error(result.message || `Agent ${agent.name} failed execution.`);
      }

      // Save checkpoint as completed
      await repository.saveCheckpoint(jobId, step.key, 'completed', result.metrics);
    }

    // Set job status to completed when all steps finish
    await repository.updateJobStatus(jobId, 'completed');
    console.log(`Job ${jobId}: Pipeline completed successfully.`);
  } catch (err: any) {
    const errorMsg = err.message || String(err);
    console.error(`Job ${jobId}: Pipeline failed.`, err);

    // Update job status to failed and save failed checkpoint
    await repository.updateJobStatus(jobId, 'failed', errorMsg);
    
    // Determine the current step where we failed
    const currentStep = steps.find((s) => !completedSteps.has(s.key))?.key || 'unknown';
    await repository.saveCheckpoint(jobId, currentStep, 'failed', { error: errorMsg });
  }
}
