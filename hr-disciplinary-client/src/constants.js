export const STATUS_LABELS = {
  misconduct_identified: 'Misconduct Identified',
  preliminary_review: 'Preliminary Review',
  show_cause_issued: 'Show Cause Notice Issued',
  explanation_submitted: 'Explanation Submitted',
  closed_no_action: 'Closed - No Action',
  suspended: 'Suspended (Pending Inquiry)',
  domestic_inquiry: 'Domestic Inquiry (Fair Hearing)',
  inquiry_report_submitted: 'Inquiry Report Submitted',
  closed_reinstated: 'Closed - Reinstated',
  second_show_cause: '2nd Show Cause Issued',
  final_explanation_submitted: 'Final Explanation Submitted',
  punishment_decided: 'Punishment Decided',
  punishment_order_issued: 'Punishment Order Issued',
  appeal_filed: 'Appeal Filed',
  appeal_resolved: 'Appeal Resolved',
};

export const STATUS_BADGE = {
  misconduct_identified: 'badge-warning',
  preliminary_review: 'badge-warning',
  show_cause_issued: 'badge-info',
  explanation_submitted: 'badge-info',
  closed_no_action: 'badge-success',
  suspended: 'badge-error',
  domestic_inquiry: 'badge-error',
  inquiry_report_submitted: 'badge-error',
  closed_reinstated: 'badge-success',
  second_show_cause: 'badge-error',
  final_explanation_submitted: 'badge-error',
  punishment_decided: 'badge-error',
  punishment_order_issued: 'badge-error',
  appeal_filed: 'badge-warning',
  appeal_resolved: 'badge-neutral',
};

export const MISCONDUCT_LABELS = {
  wilful_insubordination: '(a) Wilful insubordination / disobedience',
  theft_fraud_dishonesty: '(b) Theft, misappropriation, fraud or dishonesty',
  bribery: '(c) Taking or giving bribes',
  habitual_absence_or_10plus_days: '(d) Habitual absence / absent 10+ consecutive days',
  habitual_late_attendance: '(e) Habitual late attendance',
  habitual_breach_of_law_rule: '(f) Habitual breach of law, rule or regulation',
  disorderly_behavior_riot_arson_vandalism: '(g) Disorderly behavior, riot, arson or vandalism',
  habitual_negligence: '(h) Habitual negligence in work',
  habitual_breach_of_conduct_rules: '(i) Habitual breach of approved conduct rules',
  tampering_falsifying_records: '(j) Tampering / falsifying official records',
  other: 'Other',
};

export const PUNISHMENT_LABELS = {
  removal: '(a) Removal',
  demotion: '(b) Demotion (max 2 years)',
  promotion_stopped: '(c) Promotion stopped (max 1 year)',
  increment_withheld: '(d) Increment withheld (max 1 year)',
  fine: '(e) Fine',
  suspension_without_wages: '(f) Suspension without wages (max 7 days)',
  censure_warning: '(g) Censure and warning',
  none: 'No punishment',
};

// Ordered stages for the visual stepper (main/"happy path" branch)
export const MAIN_FLOW = [
  'misconduct_identified',
  'preliminary_review',
  'show_cause_issued',
  'explanation_submitted',
  'suspended',
  'domestic_inquiry',
  'inquiry_report_submitted',
  'second_show_cause',
  'final_explanation_submitted',
  'punishment_decided',
  'punishment_order_issued',
  'appeal_filed',
];

export const ROLE_LABELS = {
  admin: 'Administrator',
  hr_manager: 'HR Manager',
  dept_manager: 'Department Manager',
  employee: 'Employee',
};
