import { Agent, PipelineContext, AgentResult } from './types';
import { repository } from '../database/repository';

export class ResearchAgent implements Agent {
  name = 'ResearchAgent';

  async execute(context: PipelineContext): Promise<AgentResult> {
    const { jobId, country, category, timeRange } = context;

    // Simulate fetching raw data from multiple sources
    const sources = ['Reddit', 'Google Play Reviews', 'App Store Reviews', 'Quora', 'Product Hunt', 'News'];
    const rawDataRecords: Array<{ source: string; content: string; author: string }> = [];

    // Generate realistic problem narratives based on category
    const narratives = this.getNarrativesByCategory(category, country);

    sources.forEach((source) => {
      // Pick 2 random narratives for this source
      const selected = narratives.sort(() => 0.5 - Math.random()).slice(0, 2);
      selected.forEach((text, idx) => {
        rawDataRecords.push({
          source,
          content: text,
          author: `user_${source.replace(/\s+/g, '_').toLowerCase()}_${idx + Math.floor(Math.random() * 1000)}`,
        });
      });
    });

    // Save to raw_data table
    await repository.saveRawData(jobId, rawDataRecords);

    return {
      status: 'success',
      metrics: {
        rawCount: rawDataRecords.length,
      },
    };
  }

  private getNarrativesByCategory(category: string, country: string): string[] {
    const cat = category.toLowerCase();
    
    if (cat.includes('health')) {
      return [
        `Highly annoyed with my outpatient clinic in ${country}. Waited in the lobby for 2.5 hours just to get a routine check-up prescription signed. The scheduling system is completely broken.`,
        `Insurance denied my physical therapy claim for the third time. The appeal paperwork is absolute hell. It uses so many complex medical codes, I have no idea what I am doing.`,
        `Trying to manage my grandmother's 7 daily medications. The pillboxes are outdated. Wish there was an app that warns if we take pills that have negative interactions or if she skips one.`,
        `Mental health counselor appointments are so expensive here in ${country}. The booking platforms don't show real-time sliding scale pricing, so you have to call 10 places.`,
        `Sponsored Ad: Check out our new medical calendar app! It makes it super easy to track doctor appointments. Get it now on the app store!`, // spam example for cleaner agent
        `Short post: appointment sucks.`, // short review example for cleaner agent
      ];
    }

    if (cat.includes('edu')) {
      return [
        `As a parent in ${country}, school communications are a mess. We get papers in backpacks, emails, WhatsApp groups, and some portal messages. I missed the permission slip deadline again.`,
        `Struggling with virtual tutoring platforms. They charge a fortune and the student matching is terrible. My kid ended up with a tutor who didn't even know the local curriculum.`,
        `Too much homework tracking overhead. Parents have to log into 3 different portals (Google Classroom, Canvas, and a local grade tracker) just to see what is due.`,
        `Looking for open-source flashcard decks for the local college exams. Everything is behind Paywalls like Quizlet premium now. Frustrating.`,
        `Check out cheap deals on essays! Write my essay fast!`, // spam example for cleaner agent
        `Not good.`, // short review
      ];
    }

    if (cat.includes('finance') || cat.includes('pay')) {
      return [
        `SaaS subscriptions are draining my bank account. I forget to cancel free trials, and then get hit with a yearly bill. Need an automated tool that cancels card authorization before the trial ends.`,
        `Freelancer taxes in ${country} are a nightmare. Standard tax apps are built for full-time employees. Tracking write-offs and quarterly payments manually is a huge waste of time.`,
        `Foreign exchange fees on wire transfers are too high. Hard to understand the actual hidden markup on exchange rates when billing overseas clients.`,
        `Split billing apps always require everyone to have the app installed. Wish I could send a payment request link that allows direct card payment without sign-ups.`,
        `Earn $5000 a day trading crypto! Click link now!`, // spam
        `Bad fee.`, // short review
      ];
    }

    // Default D2C/Ecommerce/General
    return [
      `Package tracking is so fragmented. Ordering from multiple small D2C stores means receiving 15 emails with different tracking numbers. Need a single dashboard that auto-scans emails.`,
      `Finding sustainable/eco-friendly packaging suppliers for my small business in ${country} is very hard. Directory listings are filled with greenwashed ads.`,
      `D2C subscription boxes are hard to pause. They force you to go through a 6-step questionnaire or call customer service during business hours.`,
      `Customer return shipping labels are annoying to print. Most people don't own printers anymore. Need a QR-code based return network that works at local grocery stores.`,
      `Cheap SEO services! Buy backlinks now!`, // spam
      `Hate returns.`, // short review
    ];
  }
}
