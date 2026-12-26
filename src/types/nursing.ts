export interface PatientVitals {
  pulse: string;
  temperature: string;
  bloodPressureSys: string;
  bloodPressureDia: string;
  respiratoryRate: string;
  spo2: string;
  painScore: string;
}

export interface PatientInput {
  age: string;
  gender: "Nam" | "Nữ" | "Khác";
  medicalDiagnosis: string;
  vitals: PatientVitals;
  symptoms: string;
  additionalHistory: string;
}

export interface VitalAlert {
  parameter: string;
  value: string;
  assessment: string;
}

export interface CareGoal {
  timeframe: string;
  statement: string;
  criteria: string[];
}

export interface MonitoringIntervention {
  action: string;
  frequency: string;
  rationale: string;
}

export interface OrderIntervention {
  action: string;
  note: string;
  rationale: string;
}

export interface EducationIntervention {
  action: string;
  target: string;
  rationale: string;
}

export interface NursingDiagnosis {
  priority: number;
  nandaCode: string;
  nandaDomain: string;
  diagnosisType: string;
  title: string;
  relatedTo: string;
  evidencedBy: string;
  fullStatement: string;
  rationale: string;
  shortTermGoal: CareGoal;
  longTermGoal: CareGoal;
  interventions: {
    monitoring: MonitoringIntervention[];
    orders: OrderIntervention[];
    education: EducationIntervention[];
  };
}

export interface CarePlanResult {
  caseTitle: string;
  clinicalReasoning: string;
  vitalSummaryAlerts: VitalAlert[];
  diagnoses: NursingDiagnosis[];
  redFlags: string[];
  instructorNotes: string[];
  disclaimer: string;
}

export interface SavedCarePlanRecord {
  id: string;
  createdAt: string;
  patient: PatientInput;
  carePlan: CarePlanResult;
  checkedInterventions: Record<string, boolean>;
}

export interface SampleCase {
  id: string;
  specialty: string;
  title: string;
  summary: string;
  difficulty: string;
  patient: PatientInput;
}

export type AppTab = "planner" | "cases" | "history" | "guide";
