const DisciplinaryCase = require('../models/DisciplinaryCase');
const Employee = require('../models/Employee');
const User = require('../models/User');

const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const pushTimeline = (caseDoc, stage, remarks, user) => {
  caseDoc.timeline.push({
    stage,
    remarks: remarks || '',
    by: user?.id,
    byName: user?.name,
    date: new Date(),
  });
};

const nextCaseId = async () => {
  const year = new Date().getFullYear();
  const count = await DisciplinaryCase.countDocuments({
    caseId: { $regex: `^DC-${year}-` },
  });
  return `DC-${year}-${String(count + 1).padStart(4, '0')}`;
};

// GET /api/cases
// admin / hr_manager / dept_manager see all cases; employee only sees cases tied to their own employee record
exports.getCases = async (req, res) => {
  const filter = {};
  if (req.user.role === 'employee') {
    const me = await User.findById(req.user.id);
    if (!me?.employee) return res.json([]);
    filter.employee = me.employee;
  }
  const cases = await DisciplinaryCase.find(filter)
    .populate('employee', 'name employeeId department designation')
    .sort({ createdAt: -1 });
  res.json(cases);
};

// GET /api/cases/:id
exports.getCase = async (req, res) => {
  const caseDoc = await DisciplinaryCase.findById(req.params.id).populate(
    'employee',
    'name employeeId department designation previousRecord'
  );
  if (!caseDoc) return res.status(404).json({ message: 'Case not found' });

  if (req.user.role === 'employee') {
    const me = await User.findById(req.user.id);
    if (!me?.employee || String(me.employee) !== String(caseDoc.employee._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
  }
  res.json(caseDoc);
};

// POST /api/cases  (admin, hr_manager) -> stage: Misconduct Identified
exports.createCase = async (req, res) => {
  try {
    const { employee, misconductType, description } = req.body;
    const emp = await Employee.findById(employee);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });

    const caseDoc = await DisciplinaryCase.create({
      caseId: await nextCaseId(),
      employee,
      misconductType,
      description,
      status: 'misconduct_identified',
      createdBy: req.user.id,
      timeline: [
        {
          stage: 'misconduct_identified',
          remarks: 'Case opened',
          by: req.user.id,
          byName: req.user.name,
        },
      ],
    });
    res.status(201).json(caseDoc);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create case', error: err.message });
  }
};

// PATCH /api/cases/:id/transition  (admin, hr_manager, dept_manager, or employee depending on action)
// body: { action, ...payload }
exports.transitionCase = async (req, res) => {
  const caseDoc = await DisciplinaryCase.findById(req.params.id);
  if (!caseDoc) return res.status(404).json({ message: 'Case not found' });

  const { action } = req.body;
  const role = req.user.role;
  const isHrOrAdmin = role === 'admin' || role === 'hr_manager';
  const isReviewer = isHrOrAdmin || role === 'dept_manager';

  const bad = (msg) => res.status(400).json({ message: msg });
  const forbidden = () => res.status(403).json({ message: 'Forbidden for your role at this stage' });

  switch (action) {
    case 'preliminary_review': {
      if (!isReviewer) return forbidden();
      if (caseDoc.status !== 'misconduct_identified') return bad('Case is not awaiting preliminary review');
      caseDoc.preliminaryReview = { reviewedBy: req.user.id, notes: req.body.notes || '', date: new Date() };
      caseDoc.status = 'preliminary_review';
      pushTimeline(caseDoc, 'preliminary_review', req.body.notes, req.user);
      break;
    }

    case 'issue_show_cause': {
      // Sec 24(1)(a)-(b): written allegation, minimum 7 days to respond
      if (!isHrOrAdmin) return forbidden();
      if (caseDoc.status !== 'preliminary_review') return bad('Preliminary review must be completed first');
      const days = Number(req.body.responseDays) || 7;
      if (days < 7) return bad('Response window must be at least 7 days per BLA Section 24(1)(b)');
      caseDoc.showCauseNotice = {
        issuedDate: new Date(),
        content: req.body.content || '',
        responseDeadline: addDays(new Date(), days),
      };
      caseDoc.status = 'show_cause_issued';
      pushTimeline(caseDoc, 'show_cause_issued', `Show cause notice issued, ${days} days to respond`, req.user);
      break;
    }

    case 'submit_explanation': {
      // employee submits their own explanation, or HR/admin records it on their behalf
      if (caseDoc.status !== 'show_cause_issued') return bad('No show cause notice is pending explanation');
      if (role === 'employee') {
        const me = await User.findById(req.user.id);
        if (!me?.employee || String(me.employee) !== String(caseDoc.employee)) return forbidden();
      } else if (!isHrOrAdmin) {
        return forbidden();
      }
      caseDoc.explanation = {
        submittedDate: new Date(),
        content: req.body.content || '',
        satisfactory: null,
        decidedBy: null,
      };
      caseDoc.status = 'explanation_submitted';
      pushTimeline(caseDoc, 'explanation_submitted', 'Employee explanation received', req.user);
      break;
    }

    case 'decide_explanation': {
      // "Is Explanation Satisfactory?" Yes -> close case. No -> suspension (if required) or straight to inquiry.
      if (!isReviewer) return forbidden();
      if (caseDoc.status !== 'explanation_submitted') return bad('No explanation is pending a decision');
      const satisfactory = !!req.body.satisfactory;
      caseDoc.explanation.satisfactory = satisfactory;
      caseDoc.explanation.decidedBy = req.user.id;

      if (satisfactory) {
        caseDoc.status = 'closed_no_action';
        pushTimeline(caseDoc, 'closed_no_action', 'Explanation satisfactory - case closed, no action', req.user);
      } else if (req.body.requireSuspension) {
        if (!isHrOrAdmin) return forbidden();
        const maxDays = 60; // Sec 24(2): suspension pending inquiry, max 60 days
        caseDoc.suspension = {
          startDate: new Date(),
          endDate: addDays(new Date(), Math.min(Number(req.body.suspensionDays) || maxDays, maxDays)),
          subsistenceAllowance: Number(req.body.subsistenceAllowance) || 0,
        };
        caseDoc.status = 'suspended';
        pushTimeline(caseDoc, 'suspended', 'Explanation unsatisfactory - worker suspended pending inquiry', req.user);
      } else {
        caseDoc.status = 'domestic_inquiry';
        caseDoc.domesticInquiry.startDate = new Date();
        pushTimeline(caseDoc, 'domestic_inquiry', 'Explanation unsatisfactory - domestic inquiry started', req.user);
      }
      break;
    }

    case 'start_inquiry': {
      // Moves a suspended case into domestic inquiry, and/or records the inquiry committee.
      // Sec 24(1)(d): equal representatives of employer and workers.
      if (!isHrOrAdmin) return forbidden();
      if (!['suspended', 'explanation_submitted'].includes(caseDoc.status)) {
        return bad('Case must be suspended (or explanation decided) before starting inquiry');
      }
      caseDoc.inquiryCommittee = req.body.inquiryCommittee || [];
      caseDoc.domesticInquiry = {
        startDate: new Date(),
        hearingNotes: req.body.hearingNotes || '',
      };
      caseDoc.status = 'domestic_inquiry';
      pushTimeline(caseDoc, 'domestic_inquiry', 'Domestic inquiry (fair hearing) started', req.user);
      break;
    }

    case 'submit_inquiry_report': {
      if (!isHrOrAdmin) return forbidden();
      if (caseDoc.status !== 'domestic_inquiry') return bad('Case is not currently under domestic inquiry');
      const guilty = !!req.body.guilty;
      caseDoc.inquiryReport = {
        completedDate: new Date(),
        findings: req.body.findings || '',
        guilty,
        submittedBy: req.user.id,
      };
      caseDoc.status = 'inquiry_report_submitted';
      pushTimeline(
        caseDoc,
        'inquiry_report_submitted',
        guilty ? 'Inquiry report: guilty' : 'Inquiry report: not guilty',
        req.user
      );

      if (!guilty) {
        caseDoc.status = 'closed_reinstated';
        pushTimeline(caseDoc, 'closed_reinstated', 'Not guilty - case closed, worker reinstated', req.user);
      } else {
        caseDoc.status = 'second_show_cause';
        caseDoc.secondShowCause = { issuedDate: new Date(), content: req.body.secondShowCauseContent || '' };
        pushTimeline(caseDoc, 'second_show_cause', '2nd show cause notice issued after guilty finding', req.user);
      }
      break;
    }

    case 'submit_final_explanation': {
      if (caseDoc.status !== 'second_show_cause') return bad('No second show cause is pending a final explanation');
      if (role === 'employee') {
        const me = await User.findById(req.user.id);
        if (!me?.employee || String(me.employee) !== String(caseDoc.employee)) return forbidden();
      } else if (!isHrOrAdmin) {
        return forbidden();
      }
      caseDoc.finalExplanation = { submittedDate: new Date(), content: req.body.content || '' };
      caseDoc.status = 'final_explanation_submitted';
      pushTimeline(caseDoc, 'final_explanation_submitted', 'Final explanation received', req.user);
      break;
    }

    case 'decide_punishment': {
      // Sec 23(2)(a)-(g) punishment types; Sec 24(10): must weigh previous record, gravity, contributions
      if (!isHrOrAdmin) return forbidden();
      if (caseDoc.status !== 'final_explanation_submitted') return bad('Final explanation must be recorded first');
      caseDoc.punishment.type = req.body.punishmentType || 'censure_warning';
      caseDoc.punishment.details = req.body.details || '';
      caseDoc.punishment.decidedBy = req.user.id;
      caseDoc.punishment.considerationsNoted = req.body.considerationsNoted || '';
      caseDoc.status = 'punishment_decided';
      pushTimeline(caseDoc, 'punishment_decided', `Punishment decided: ${caseDoc.punishment.type}`, req.user);
      break;
    }

    case 'issue_punishment_order': {
      // Sec 24(1)(e): requires employer/manager approval. Restrict to admin.
      if (role !== 'admin') return forbidden();
      if (caseDoc.status !== 'punishment_decided') return bad('Punishment must be decided first');
      caseDoc.punishment.approvedByEmployer = true;
      caseDoc.punishment.orderDate = new Date();
      caseDoc.status = 'punishment_order_issued';
      pushTimeline(caseDoc, 'punishment_order_issued', 'Punishment order approved and issued', req.user);
      break;
    }

    case 'file_appeal': {
      if (caseDoc.status !== 'punishment_order_issued') return bad('Only an issued punishment order can be appealed');
      if (role === 'employee') {
        const me = await User.findById(req.user.id);
        if (!me?.employee || String(me.employee) !== String(caseDoc.employee)) return forbidden();
      } else if (!isHrOrAdmin) {
        return forbidden();
      }
      caseDoc.appeal = {
        filed: true,
        filedDate: new Date(),
        grounds: req.body.grounds || '',
        outcome: 'pending',
      };
      caseDoc.status = 'appeal_filed';
      pushTimeline(caseDoc, 'appeal_filed', 'Right to appeal exercised', req.user);
      break;
    }

    case 'resolve_appeal': {
      if (role !== 'admin') return forbidden();
      if (caseDoc.status !== 'appeal_filed') return bad('No appeal is pending');
      caseDoc.appeal.outcome = req.body.outcome === 'overturned' ? 'overturned' : 'upheld';
      caseDoc.appeal.resolvedDate = new Date();
      caseDoc.status = 'appeal_resolved';
      pushTimeline(caseDoc, 'appeal_resolved', `Appeal ${caseDoc.appeal.outcome}`, req.user);
      break;
    }

    default:
      return bad(`Unknown action: ${action}`);
  }

  await caseDoc.save();
  res.json(caseDoc);
};
