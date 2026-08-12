const mongoose = require('mongoose');

// Status values mirror the flowchart:
// Misconduct Identified -> Preliminary Review -> Show Cause Notice -> Employee Explanation
// -> (Satisfactory? Yes -> Closed / No -> Suspension -> Domestic Inquiry -> Inquiry Report
// -> (Not guilty -> Closed/Reinstated) / (Guilty -> 2nd Show Cause -> Final Explanation
// -> Disciplinary Punishment -> Punishment Order Issued -> Right to Appeal)
const STATUS = [
  'misconduct_identified',
  'preliminary_review',
  'show_cause_issued',
  'explanation_submitted',
  'closed_no_action', // Explanation satisfactory -> Close Case / No Action
  'suspended', // Explanation not satisfactory -> Suspension (if required)
  'domestic_inquiry', // Fair hearing in progress
  'inquiry_report_submitted',
  'closed_reinstated', // Inquiry finds not guilty
  'second_show_cause', // Inquiry finds guilty
  'final_explanation_submitted',
  'punishment_decided',
  'punishment_order_issued',
  'appeal_filed',
  'appeal_resolved',
];

// Misconduct categories per BLA Section 23(4)(a)-(j)
const MISCONDUCT_TYPES = [
  'wilful_insubordination', // (a)
  'theft_fraud_dishonesty', // (b)
  'bribery', // (c)
  'habitual_absence_or_10plus_days', // (d)
  'habitual_late_attendance', // (e)
  'habitual_breach_of_law_rule', // (f)
  'disorderly_behavior_riot_arson_vandalism', // (g)
  'habitual_negligence', // (h)
  'habitual_breach_of_conduct_rules', // (i)
  'tampering_falsifying_records', // (j)
  'other',
];

// Punishment types per BLA Section 23(2)(a)-(g)
const PUNISHMENT_TYPES = [
  'removal', // (a)
  'demotion', // (b) max 2 years
  'promotion_stopped', // (c) max 1 year
  'increment_withheld', // (d) max 1 year
  'fine', // (e)
  'suspension_without_wages', // (f) max 7 days
  'censure_warning', // (g)
  'none',
];

const timelineEntrySchema = new mongoose.Schema(
  {
    stage: { type: String, required: true },
    remarks: { type: String, default: '' },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    byName: { type: String },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const disciplinaryCaseSchema = new mongoose.Schema(
  {
    caseId: { type: String, required: true, unique: true }, // e.g. DC-2026-0001
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    misconductType: { type: String, enum: MISCONDUCT_TYPES, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: STATUS, default: 'misconduct_identified' },

    preliminaryReview: {
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      notes: { type: String, default: '' },
      date: { type: Date },
    },

    showCauseNotice: {
      issuedDate: { type: Date },
      content: { type: String, default: '' },
      responseDeadline: { type: Date }, // Sec 24(1)(b): minimum 7 days
    },

    explanation: {
      submittedDate: { type: Date },
      content: { type: String, default: '' },
      satisfactory: { type: Boolean, default: null },
      decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },

    suspension: {
      startDate: { type: Date },
      endDate: { type: Date }, // Sec 24(2): max 60 days pending inquiry
      subsistenceAllowance: { type: Number, default: 0 },
    },

    inquiryCommittee: [
      {
        name: { type: String },
        representing: { type: String, enum: ['employer', 'worker'] },
      },
    ],

    domesticInquiry: {
      startDate: { type: Date },
      hearingNotes: { type: String, default: '' },
    },

    inquiryReport: {
      completedDate: { type: Date }, // Sec 24(1)(d): within 60 days
      findings: { type: String, default: '' },
      guilty: { type: Boolean, default: null },
      submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },

    secondShowCause: {
      issuedDate: { type: Date },
      content: { type: String, default: '' },
    },

    finalExplanation: {
      submittedDate: { type: Date },
      content: { type: String, default: '' },
    },

    punishment: {
      type: { type: String, enum: PUNISHMENT_TYPES, default: 'none' },
      details: { type: String, default: '' },
      decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      approvedByEmployer: { type: Boolean, default: false }, // Sec 24(1)(e)
      orderDate: { type: Date },
      considerationsNoted: { type: String, default: '' }, // Sec 24(10): previous record, gravity, contributions
    },

    appeal: {
      filed: { type: Boolean, default: false },
      filedDate: { type: Date },
      grounds: { type: String, default: '' },
      outcome: { type: String, enum: ['pending', 'upheld', 'overturned', ''], default: '' },
      resolvedDate: { type: Date },
    },

    timeline: [timelineEntrySchema],

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DisciplinaryCase', disciplinaryCaseSchema);
module.exports.STATUS = STATUS;
module.exports.MISCONDUCT_TYPES = MISCONDUCT_TYPES;
module.exports.PUNISHMENT_TYPES = PUNISHMENT_TYPES;
