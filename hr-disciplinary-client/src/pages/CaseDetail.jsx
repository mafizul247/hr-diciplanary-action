import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import axiosSecure from '../api/axiosSecure';
import Navbar from '../components/Navbar.jsx';
import CaseWorkflowStepper from '../components/CaseWorkflowStepper.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { STATUS_LABELS, STATUS_BADGE, MISCONDUCT_LABELS, PUNISHMENT_LABELS } from '../constants';

const CaseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [caseDoc, setCaseDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const isHrOrAdmin = user.role === 'admin' || user.role === 'hr_manager';
  const isReviewer = isHrOrAdmin || user.role === 'dept_manager';

  const load = async () => {
    setLoading(true);
    try {
      const res = await axiosSecure.get(`/cases/${id}`);
      setCaseDoc(res.data);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load case');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const doAction = async (action, payload = {}) => {
    setBusy(true);
    try {
      const res = await axiosSecure.patch(`/cases/${id}/transition`, { action, ...payload });
      setCaseDoc(res.data);
      toast.success('Case updated');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="p-6 flex justify-center">
          <span className="loading loading-spinner loading-lg" />
        </div>
      </div>
    );
  }

  if (!caseDoc) return null;

  const status = caseDoc.status;

  return (
    <div>
      <Navbar />
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h1 className="text-2xl font-bold">{caseDoc.caseId}</h1>
            <span className={`badge ${STATUS_BADGE[status]} badge-lg`}>{STATUS_LABELS[status]}</span>
          </div>
          <p className="text-base-content/70">
            {caseDoc.employee?.name} ({caseDoc.employee?.employeeId}) - {caseDoc.employee?.department} /{' '}
            {caseDoc.employee?.designation}
          </p>
        </div>

        <div className="card bg-base-100 shadow p-4">
          <CaseWorkflowStepper status={status} />
        </div>

        <div className="card bg-base-100 shadow p-4">
          <h2 className="font-semibold mb-2">Case Details</h2>
          <p className="text-sm">
            <span className="font-medium">Misconduct type:</span> {MISCONDUCT_LABELS[caseDoc.misconductType]}
          </p>
          <p className="text-sm mt-1">
            <span className="font-medium">Description:</span> {caseDoc.description}
          </p>
          {caseDoc.employee?.previousRecord && (
            <p className="text-sm mt-1">
              <span className="font-medium">Previous record:</span> {caseDoc.employee.previousRecord}
            </p>
          )}
        </div>

        {/* ---- Action panel, dependent on status + role ---- */}
        <div className="card bg-base-100 shadow p-4">
          <h2 className="font-semibold mb-3">Next Action</h2>

          {status === 'misconduct_identified' && isReviewer && (
            <ActionForm
              fields={[{ name: 'notes', label: 'Preliminary review notes', type: 'textarea' }]}
              buttonLabel="Complete Preliminary Review"
              onSubmit={(vals) => doAction('preliminary_review', vals)}
              busy={busy}
            />
          )}

          {status === 'preliminary_review' && isHrOrAdmin && (
            <ActionForm
              fields={[
                { name: 'content', label: 'Show cause notice content', type: 'textarea' },
                { name: 'responseDays', label: 'Response window (days, min 7)', type: 'number', defaultValue: 7 },
              ]}
              buttonLabel="Issue Show Cause Notice"
              onSubmit={(vals) => doAction('issue_show_cause', vals)}
              busy={busy}
            />
          )}

          {status === 'show_cause_issued' && (
            <ActionForm
              fields={[{ name: 'content', label: 'Explanation', type: 'textarea' }]}
              buttonLabel="Submit Explanation"
              onSubmit={(vals) => doAction('submit_explanation', vals)}
              busy={busy}
              disabled={user.role !== 'employee' && !isHrOrAdmin}
            />
          )}

          {status === 'explanation_submitted' && isReviewer && (
            <div className="space-y-3">
              <div className="p-3 bg-base-200 rounded">
                <p className="text-sm font-medium">Employee's explanation:</p>
                <p className="text-sm">{caseDoc.explanation?.content}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-success btn-sm" disabled={busy} onClick={() => doAction('decide_explanation', { satisfactory: true })}>
                  Satisfactory - Close Case
                </button>
                {isHrOrAdmin && (
                  <>
                    <button
                      className="btn btn-error btn-sm"
                      disabled={busy}
                      onClick={() =>
                        doAction('decide_explanation', {
                          satisfactory: false,
                          requireSuspension: true,
                          suspensionDays: 60,
                          subsistenceAllowance: 0,
                        })
                      }
                    >
                      Not Satisfactory - Suspend &amp; Investigate
                    </button>
                    <button
                      className="btn btn-warning btn-sm"
                      disabled={busy}
                      onClick={() => doAction('decide_explanation', { satisfactory: false, requireSuspension: false })}
                    >
                      Not Satisfactory - Straight to Inquiry
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {status === 'suspended' && isHrOrAdmin && (
            <ActionForm
              fields={[{ name: 'hearingNotes', label: 'Domestic inquiry / committee notes', type: 'textarea' }]}
              buttonLabel="Start Domestic Inquiry"
              onSubmit={(vals) => doAction('start_inquiry', vals)}
              busy={busy}
            />
          )}

          {status === 'domestic_inquiry' && isHrOrAdmin && (
            <div className="space-y-3">
              <ActionForm
                fields={[{ name: 'findings', label: 'Inquiry findings', type: 'textarea' }]}
                buttonLabel="Submit Report: Guilty"
                onSubmit={(vals) => doAction('submit_inquiry_report', { ...vals, guilty: true })}
                busy={busy}
              />
              <ActionForm
                fields={[{ name: 'findings', label: 'Inquiry findings', type: 'textarea' }]}
                buttonLabel="Submit Report: Not Guilty"
                onSubmit={(vals) => doAction('submit_inquiry_report', { ...vals, guilty: false })}
                busy={busy}
                buttonClass="btn-success"
              />
            </div>
          )}

          {status === 'second_show_cause' && (
            <ActionForm
              fields={[{ name: 'content', label: 'Final explanation', type: 'textarea' }]}
              buttonLabel="Submit Final Explanation"
              onSubmit={(vals) => doAction('submit_final_explanation', vals)}
              busy={busy}
              disabled={user.role !== 'employee' && !isHrOrAdmin}
            />
          )}

          {status === 'final_explanation_submitted' && isHrOrAdmin && (
            <ActionForm
              fields={[
                {
                  name: 'punishmentType',
                  label: 'Punishment (BLA Sec 23(2))',
                  type: 'select',
                  options: PUNISHMENT_LABELS,
                },
                { name: 'details', label: 'Details', type: 'textarea' },
                {
                  name: 'considerationsNoted',
                  label: 'Considerations (previous record, gravity, contributions - Sec 24(10))',
                  type: 'textarea',
                },
              ]}
              buttonLabel="Decide Punishment"
              onSubmit={(vals) => doAction('decide_punishment', vals)}
              busy={busy}
            />
          )}

          {status === 'punishment_decided' && user.role === 'admin' && (
            <button className="btn btn-primary" disabled={busy} onClick={() => doAction('issue_punishment_order')}>
              Approve &amp; Issue Punishment Order
            </button>
          )}
          {status === 'punishment_decided' && user.role !== 'admin' && (
            <div className="alert alert-info text-sm">Awaiting employer/administrator approval to issue the order (Sec 24(1)(e)).</div>
          )}

          {status === 'punishment_order_issued' && (
            <ActionForm
              fields={[{ name: 'grounds', label: 'Grounds for appeal', type: 'textarea' }]}
              buttonLabel="File Appeal"
              onSubmit={(vals) => doAction('file_appeal', vals)}
              busy={busy}
              disabled={user.role !== 'employee' && !isHrOrAdmin}
            />
          )}

          {status === 'appeal_filed' && user.role === 'admin' && (
            <div className="flex gap-2">
              <button className="btn btn-success btn-sm" disabled={busy} onClick={() => doAction('resolve_appeal', { outcome: 'overturned' })}>
                Overturn Decision
              </button>
              <button className="btn btn-error btn-sm" disabled={busy} onClick={() => doAction('resolve_appeal', { outcome: 'upheld' })}>
                Uphold Decision
              </button>
            </div>
          )}

          {['closed_no_action', 'closed_reinstated', 'appeal_resolved'].includes(status) && (
            <div className="alert alert-success text-sm">This case is closed.</div>
          )}
        </div>

        {/* ---- Timeline ---- */}
        <div className="card bg-base-100 shadow p-4">
          <h2 className="font-semibold mb-3">Timeline</h2>
          <ul className="timeline timeline-vertical">
            {caseDoc.timeline?.map((t, idx) => (
              <li key={idx}>
                {idx !== 0 && <hr />}
                <div className="timeline-start text-xs text-base-content/60">
                  {new Date(t.date).toLocaleString()}
                </div>
                <div className="timeline-middle">•</div>
                <div className="timeline-end timeline-box">
                  <p className="font-medium text-sm">{STATUS_LABELS[t.stage] || t.stage}</p>
                  {t.remarks && <p className="text-xs text-base-content/70">{t.remarks}</p>}
                  {t.byName && <p className="text-xs text-base-content/50">by {t.byName}</p>}
                </div>
                {idx !== caseDoc.timeline.length - 1 && <hr />}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

// Small reusable inline form for a single workflow action
const ActionForm = ({ fields, buttonLabel, onSubmit, busy, disabled, buttonClass = 'btn-primary' }) => {
  const [values, setValues] = useState(() => {
    const init = {};
    fields.forEach((f) => (init[f.name] = f.defaultValue ?? ''));
    return init;
  });

  const handleChange = (name, value) => setValues((v) => ({ ...v, [name]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(values);
  };

  if (disabled) {
    return <div className="alert text-sm">Waiting on the employee (or HR on their behalf) for this step.</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      {fields.map((f) => (
        <div className="form-control" key={f.name}>
          <label className="label">
            <span className="label-text">{f.label}</span>
          </label>
          {f.type === 'textarea' ? (
            <textarea
              className="textarea textarea-bordered"
              rows={3}
              value={values[f.name]}
              onChange={(e) => handleChange(f.name, e.target.value)}
            />
          ) : f.type === 'select' ? (
            <select
              className="select select-bordered"
              value={values[f.name]}
              onChange={(e) => handleChange(f.name, e.target.value)}
            >
              <option value="">-- Select --</option>
              {Object.entries(f.options).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={f.type || 'text'}
              className="input input-bordered"
              value={values[f.name]}
              onChange={(e) => handleChange(f.name, e.target.value)}
            />
          )}
        </div>
      ))}
      <button type="submit" className={`btn ${buttonClass} btn-sm`} disabled={busy}>
        {busy ? <span className="loading loading-spinner loading-xs" /> : buttonLabel}
      </button>
    </form>
  );
};

export default CaseDetail;
