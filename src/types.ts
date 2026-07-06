export type ModuleType =
  | "dashboard"
  | "datacenter"
  | "chat"
  | "analytics"
  | "predictions"
  | "recommendations"
  | "risks"
  | "simulator"
  | "reports"
  | "alerts"
  | "knowledge"
  | "audits";

export interface CitySummary {
  cityName: string;
  population: number;
  activeSensors: number;
  overallHealthIndex: number;
  alertCount: number;
}

export interface TrafficRecord {
  hour: string;
  volume: number;
  congestion: number;
  avgSpeed: number;
  incident: boolean;
  incidentDetails?: string;
}

export interface AQIRecord {
  zone: string;
  aqi: number;
  pm25: number;
  no2: number;
  status: "Good" | "Moderate" | "Unhealthy" | string;
}

export interface EnergyRecord {
  sector: string;
  currentDemand: number; // in MW
  peakCapacity: number; // in MW
  renewableRatio: number; // %
}

export interface WasteRecord {
  sector: string;
  fillLevel: number; // %
  collectionsToday: number;
  dispatchRequested: boolean;
  type: string;
}

export interface HealthcareRecord {
  facility: string;
  occupancy: number; // %
  avgWaitMins: number;
  criticalStaffCount: number;
}

export interface AlertRecord {
  id: string;
  timestamp: string;
  module: string;
  title: string;
  severity: "low" | "medium" | "high";
  message: string;
}

export interface PolicyRecord {
  id: string;
  title: string;
  type: string;
  author: string;
  draftDate: string;
  excerpt: string;
}

export interface CityDataState {
  summary: CitySummary;
  traffic: TrafficRecord[];
  airQuality: AQIRecord[];
  energy: EnergyRecord[];
  waste: WasteRecord[];
  healthcare: HealthcareRecord[];
  recentAlerts: AlertRecord[];
  policies: PolicyRecord[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface SimulationResult {
  scenarioTitle: string;
  probabilityScore: number;
  executiveSummary: string;
  sectors: Array<{
    name: string;
    percentageShift: number;
    metricLabel: string;
    direction: "up" | "down" | "stable";
    severity: "low" | "medium" | "high" | "critical";
    narrative: string;
  }>;
  emergencyRecommendations: Array<{
    title: string;
    priority: string;
    estimatedCost: string;
    expectedImpact: string;
    confidenceScore: number;
    reasoning: string;
  }>;
}

export interface ProfileResult {
  summary: string;
  rowCount: number;
  missingValuesCount: number;
  columns: Array<{
    name: string;
    type: string;
    completenessPercent: number;
    description: string;
  }>;
  detectedAnomalies: Array<{
    row: string;
    issue: string;
    impact: string;
  }>;
  suggestedKPIs: string[];
  municipalActionability: string;
}

export interface PolicyReportResult {
  title: string;
  documentId: string;
  author: string;
  executiveSummary: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bulletPoints: string[];
  }>;
  budgetProjection: {
    totalRequired: string;
    allocationBreakdown: Array<{
      item: string;
      percentage: number;
      cost: string;
    }>;
  };
  safetyIndexRiskScore: string;
}

export interface AuditLog {
  timestamp: string;
  user: string;
  action: string;
  module: string;
  severity: "info" | "warning" | "critical";
  details: string;
}
