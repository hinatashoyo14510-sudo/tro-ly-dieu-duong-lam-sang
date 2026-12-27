const stringField = { type: "string" };

const interventionSchema = {
  type: "object",
  properties: {
    monitoring: stringField,
    orders: stringField,
    education: stringField
  },
  required: ["monitoring", "orders", "education"]
};

const diagnosisSchema = {
  type: "object",
  properties: {
    priority: { type: "integer" },
    nandaCode: stringField,
    nandaDomain: stringField,
    diagnosisType: stringField,
    title: stringField,
    relatedTo: stringField,
    evidencedBy: stringField,
    fullStatement: stringField,
    rationale: stringField,
    shortTermGoal: stringField,
    longTermGoal: stringField,
    interventions: interventionSchema
  },
  required: [
    "priority",
    "nandaCode",
    "nandaDomain",
    "diagnosisType",
    "title",
    "relatedTo",
    "evidencedBy",
    "fullStatement",
    "rationale",
    "shortTermGoal",
    "longTermGoal",
    "interventions"
  ]
};

export const CARE_PLAN_SCHEMA = {
  type: "object",
  properties: {
    caseTitle: stringField,
    clinicalReasoning: stringField,
    vitalSummaryAlerts: {
      type: "array",
      items: stringField
    },
    diagnoses: {
      type: "array",
      items: diagnosisSchema,
      minItems: 3,
      maxItems: 3
    },
    redFlags: {
      type: "array",
      items: stringField
    },
    instructorNotes: stringField,
    disclaimer: stringField
  },
  required: [
    "caseTitle",
    "clinicalReasoning",
    "vitalSummaryAlerts",
    "diagnoses",
    "redFlags",
    "instructorNotes",
    "disclaimer"
  ]
};
