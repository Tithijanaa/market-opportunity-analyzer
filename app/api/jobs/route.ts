import { NextResponse } from 'next/server';
import { after } from 'next/server';
import { repository } from '@/lib/database/repository';
import { runPipeline } from '@/lib/agents/orchestrator';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.resume && body.jobId) {
      const job = await repository.getJob(body.jobId);
      if (!job) {
        return NextResponse.json({ error: 'Job not found' }, { status: 404 });
      }

      // Run orchestrator in background without blocking response
      after(async () => {
        try {
          await runPipeline(body.jobId);
        } catch (err) {
          console.error(`Background resume failed for job ${body.jobId}:`, err);
        }
      });

      return NextResponse.json({ status: 'resumed', jobId: body.jobId }, { status: 200 });
    }

    const { country, category, businessType, timeRange } = body;

    if (!country || !category || !businessType || !timeRange) {
      return NextResponse.json(
        { error: 'Missing required parameters: country, category, businessType, timeRange' },
        { status: 400 }
      );
    }

    // Create job entry in database
    const job = await repository.createJob({
      country,
      category,
      business_type: businessType,
      time_range: timeRange,
    });

    // Schedule background pipeline run
    after(async () => {
      try {
        await runPipeline(job.id);
      } catch (err) {
        console.error(`Background pipeline failed for job ${job.id}:`, err);
      }
    });

    return NextResponse.json({ status: 'created', jobId: job.id }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function GET() {
  try {
    const jobs = await repository.getJobs();
    return NextResponse.json(jobs, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
