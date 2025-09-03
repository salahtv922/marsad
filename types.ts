
export enum Language {
  EN = 'en',
  AR = 'ar',
}

export interface Source {
  uri: string;
  title: string;
}

export interface Incident {
  title: string;
  location: string;
  date: string;
  summary: string;
  impact: string;
  actors: string;
  category: string;
  significance: string;
  sources: Source[];
}

export interface Report {
  dailyBriefing: string;
  incidents: Incident[];
}