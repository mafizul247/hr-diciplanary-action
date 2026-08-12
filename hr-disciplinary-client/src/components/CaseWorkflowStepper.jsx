import { MAIN_FLOW, STATUS_LABELS } from '../constants';

// Terminal/closed statuses that branch off the main flow
const CLOSED_STATUSES = ['closed_no_action', 'closed_reinstated', 'appeal_resolved'];

const CaseWorkflowStepper = ({ status }) => {
  const isClosed = CLOSED_STATUSES.includes(status);
  const currentIndex = MAIN_FLOW.indexOf(status);

  return (
    <div className="w-full overflow-x-auto py-2">
      <ul className="steps steps-horizontal w-full min-w-[900px]">
        {MAIN_FLOW.map((stage, idx) => {
          const done = isClosed ? true : idx <= currentIndex;
          return (
            <li key={stage} className={`step ${done ? 'step-primary' : ''} text-xs`}>
              {STATUS_LABELS[stage]}
            </li>
          );
        })}
      </ul>
      {isClosed && (
        <div className="mt-2 text-sm font-medium text-success">
          Case closed: {STATUS_LABELS[status]}
        </div>
      )}
    </div>
  );
};

export default CaseWorkflowStepper;
