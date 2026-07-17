// AgentProgress.jsx
// Renders the 3-step pipeline progress bar at the top of the results screen.
// Props:
//   - insightResults: array of result objects to determine how many are done
//   - phase: 'researching' | 'done' — used to light up the summary step

const AgentProgress = ({ insightResults, phase }) => {
  const doneCount = insightResults.filter((r) => r.status === "done").length;

  return (
    <div className="pipeline">
      {/* Step 1: Sub-question generation — done as soon as cards appear */}
      <div
        className={`pipeline-step ${insightResults.length > 0 ? "done" : "active"}`}
      >
        <div className="step-icon">✦</div>
        <div className="step-label">Sub-questions</div>
      </div>

      {/* Step 2: Insight generation — active while any card is loading */}
      <div
        className={`pipeline-step ${phase === "done" ? "done" : doneCount > 0 ? "active" : ""}`}
      >
        <div className="step-icon">◈</div>
        <div className="step-label">Insight generation</div>
      </div>

      {/* Step 3: Executive summary — only lights up when all 3 are done */}
      <div className={`pipeline-step ${phase === "done" ? "done" : ""}`}>
        <div className="step-icon">◉</div>
        <div className="step-label">Executive summary</div>
      </div>
    </div>
  );
};

export default AgentProgress;
