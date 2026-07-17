// SubQuestionCard.jsx
// Displays a single sub-question and its current state in the pipeline.
// Props:
//   - result: { subQuestion: string, insights: string[] | null, status: 'pending' | 'loading' | 'done' }
//   - index: number (0-2) — used to display "Sub-question 1/2/3"
// Renders three distinct UIs based on status:
//   pending  → dimmed card, no insights shown yet
//   loading  → shimmer skeleton bars while the LLM call is in progress
//   done     → insights fade in one by one with staggered CSS animation

const SubQuestionCard = ({ result, index }) => {
  const tagMap = { loading: "loading-tag", done: "done-tag", pending: "" };
  const tagLabel = {
    loading: "Generating insights...",
    done: "Complete",
    pending: "Pending",
  };

  return (
    <div className={`sq-card ${result.status}`}>
      <div className="sq-meta">
        <div className="sq-num">{index + 1}</div>
        <div className={`sq-tag ${tagMap[result.status]}`}>
          {tagLabel[result.status]}
        </div>
      </div>

      <div className="sq-question">{result.subQuestion}</div>

      {result.status === "loading" && (
        <div>
          {[80, 65, 72].map((w, i) => (
            <div key={i} className="shimmer-row">
              <div className="shimmer" style={{ width: `${w}%` }} />
              <div className="shimmer" style={{ width: `${w - 15}%` }} />
            </div>
          ))}
        </div>
      )}

      {result.status === "done" && result.insights && (
        <div>
          {result.insights.map((insight, i) => (
            <div
              key={i}
              className="insight-item"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="insight-dot" />
              <div>{insight}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubQuestionCard;
