export function StepIndicator({
  steps,
  currentStep,
}: {
  steps: string[];
  currentStep: number;
}) {
  return (
    <div className="step-indicator">
      {steps.map((label, i) => {
        const isDone = i < currentStep;
        const isCurrent = i === currentStep;
        const connectorDone = i <= currentStep;

        return (
          <div className="step-indicator-item" key={label}>
            {i !== 0 && (
              <div
                className={`step-indicator-connector${
                  connectorDone ? " done" : ""
                }`}
              />
            )}
            <div
              className={`step-indicator-circle${isDone ? " done" : ""}${
                isCurrent ? " current" : ""
              }`}
            >
              {isDone ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5L6.5 12L13 4.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                i + 1
              )}
            </div>
            <div
              className={`step-indicator-label${
                isCurrent ? " current" : isDone ? " done" : ""
              }`}
            >
              {label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
