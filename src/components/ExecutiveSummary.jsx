// ExecutiveSummary.jsx
// Renders the final synthesis section after all 3 sub-questions are processed.
// Props:
//   - summary: string — the 100-150 word executive summary from the LLM
//   - onCopy: () => void — copies the full report to clipboard
//   - onReset: () => void — clears all state and returns to the input screen
// Visually distinct from SubQuestionCards via a different border and
// background gradient to signal this is the final output.
const ExecutiveSummary = ({ summary, onCopy, onReset }) => (
  <div className="summary-card">
    <div className="summary-eyebrow">Executive Summary</div>
    <div className="summary-text">{summary}</div>
    <div className="summary-actions">
      <button className="btn-copy" onClick={onCopy}>
        ⎘ Copy report
      </button>
      <button className="btn-new" onClick={onReset}>
        ↺ New research
      </button>
    </div>
  </div>
);

export default ExecutiveSummary;
