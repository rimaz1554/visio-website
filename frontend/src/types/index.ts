export type InstitutionType = 'Bank' | 'Hospital' | 'Government Office';

export type PublicCrowdStatus = 'Normal' | 'Busy' | 'Very Busy' | 'Unavailable';

export type StaffCrowdStatus = 'Normal' | 'Warning' | 'Critical' | 'Unavailable';

export type CameraSourceType = 'RTSP' | 'Webcam' | 'Simulation';

export type CameraConnectionStatus = 'Online' | 'Offline' | 'Simulation';

export interface Point {
  x: number; // 0 to 100 percentage across preview canvas
  y: number; // 0 to 100 percentage down preview canvas
}

export interface HourlyPatternPoint {
  hour: string;
  occupancy: number;
  predicted?: number;
  estimatedWaitRange?: string;
}

export interface QuietPeriod {
  label: string;
  timeWindow: string;
  expectedOccupancy: number;
  note: string;
}

export interface Branch {
  id: string;
  name: string;
  city: 'Colombo' | 'Galle' | 'Kandy' | 'Matara';
  address: string;
  institutionType: InstitutionType;
  openingHours: string;
  phone: string;
  maxCapacity: number;
  stabilisedPeopleCount: number;
  lastUpdated: string;
  isDataAvailable: boolean;
  hasSufficientHistory: boolean;
  unavailableReason?: string;
  description: string;
  quietPeriods: QuietPeriod[];
  hourlyPattern: HourlyPatternPoint[];
}

export interface Camera {
  id: string;
  name: string;
  branchId: string;
  location: string;
  sourceType: CameraSourceType;
  rtspUrl: string;
  status: CameraConnectionStatus;
  enabled: boolean;
  isConnected: boolean;
  lastConnected: string;
  lastValidDetection: string;
  rawCount: number;
  stabilisedCount: number;
  maxCapacity: number;
}

export interface MonitoringZone {
  id: string;
  cameraId: string;
  branchId: string;
  name: string;
  polygonPoints: Point[];
  maxCapacity: number;
  warningThreshold: number;
  criticalThreshold: number;
  currentCount: number;
}

export type AlertSeverity = 'Early Warning' | 'Warning' | 'Critical';

export interface AlertItem {
  id: string;
  severity: AlertSeverity;
  reason: string;
  cameraId: string;
  cameraName: string;
  zoneId: string;
  zoneName: string;
  currentOccupancy: number;
  threshold: number;
  persistenceSeconds: number;
  timestamp: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export type IncidentStatus = 'Open' | 'Acknowledged' | 'Resolved';

export interface IncidentTimelineEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  note: string;
}

export interface Incident {
  id: string;
  title: string;
  severity: 'Warning' | 'Critical';
  status: IncidentStatus;
  cameraId: string;
  cameraName: string;
  zoneId: string;
  zoneName: string;
  createdAt: string;
  updatedAt: string;
  assignedStaff: string;
  occupancyAtTrigger: number;
  resolutionNotes?: string;
  timeline: IncidentTimelineEntry[];
}

export interface OccupancyTrendPoint {
  time: string;
  occupancy: number;
  rawCount: number;
  stabilisedCount: number;
  predicted?: number;
}

export interface DailyComparisonPoint {
  day: string;
  averageOccupancy: number;
  peakOccupancy: number;
  baselineOccupancy: number;
}

export interface PredictionStep {
  horizonLabel: string;
  minutesAhead: number;
  estimatedOccupancy: number;
  estimatedCount: number;
}

export interface SystemSettings {
  staffDisplayName: string;
  staffRole: string;
  staffEmail: string;
  branchId: string;
  branchName: string;
  maxCapacity: number;
  warningThreshold: number;
  criticalThreshold: number;
  alertPersistenceSeconds: number;
  forecastEnabled: boolean;
  emailNotifications: boolean;
  inAppSoundAlerts: boolean;
  simulationMode: boolean;
  dataRetentionDays: number;
}

export interface CustomerAccount {
  id: string;
  email: string;
  fullName: string;
}

export interface StaffAccount {
  workspaceMode?: "demo"|"pilot";
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  assignedBranchId: string;
}
