import { NextResponse } from 'next/server';
import { repository } from '@/lib/database/repository';

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;

    const job = await repository.getJob(id);
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const checkpoints = await repository.getJobCheckpoints(id);

    // If job failed or is still running, return current status and checkpoints
    if (job.status !== 'completed') {
      return NextResponse.json({
        job,
        checkpoints,
      }, { status: 200 });
    }

    // Fetch full pipeline results once completed
    const opportunities = await repository.getOpportunities(id);
    const apps = await repository.getApps(id);
    const competitors = await repository.getCompetitors(id);
    const report = await repository.getReport(id);

    return NextResponse.json({
      job,
      checkpoints,
      opportunities,
      apps,
      competitors,
      report,
    }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
