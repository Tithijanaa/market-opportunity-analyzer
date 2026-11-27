export interface PipelineContext {
  jobId: string;
  country: string;
  category: string;
  businessType: string;
  timeRange: string;
}

export interface AgentResult {
  status: 'success' | 'failed';
  message?: string;
  metrics?: {
    rawCount?: number;
    cleanCount?: number;
    extractedCount?: number;
    groupedCount?: number;
    opportunitiesCount?: number;
    appsCount?: number;
    competitorsCount?: number;
    [key: string]: any;
  };
}

export interface Agent {
  name: string;
  execute(context: PipelineContext): Promise<AgentResult>;
}
