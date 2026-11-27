import { Agent } from './types';
import { ResearchAgent } from './ResearchAgent';
import { CleanerAgent } from './CleanerAgent';
import { ExtractorAgent } from './ExtractorAgent';
import { GroupingAgent } from './GroupingAgent';
import { OpportunityAgent } from './OpportunityAgent';
import { GeneratorAgent } from './GeneratorAgent';
import { CompetitorAgent } from './CompetitorAgent';
import { ReporterAgent } from './ReporterAgent';

export const AgentFactory = {
  create(type: string): Agent {
    const t = type.toLowerCase();
    switch (t) {
      case 'research':
      case 'researchagent':
        return new ResearchAgent();
      case 'cleaner':
      case 'cleaneragent':
        return new CleanerAgent();
      case 'extractor':
      case 'extractoragent':
      case 'problemextractor':
      case 'problemextractoragent':
        return new ExtractorAgent();
      case 'grouping':
      case 'groupingagent':
        return new GroupingAgent();
      case 'opportunity':
      case 'opportunityagent':
        return new OpportunityAgent();
      case 'generator':
      case 'generatoragent':
      case 'appplanner':
      case 'appplanneragent':
        return new GeneratorAgent();
      case 'competitor':
      case 'competitoragent':
        return new CompetitorAgent();
      case 'reporter':
      case 'reporteragent':
        return new ReporterAgent();
      default:
        throw new Error(`Unknown agent type: ${type}`);
    }
  },
};
