// TopicInput.jsx
// Renders the landing/input screen where the user enters a research topic.
// Props:
//   - onStart(topic): called with the validated topic string when user submits
//   - examples: string[] of example topics shown as clickable chips
//   - error: any runtime error string passed down from App.js to display here
// Handles its own validation state (topics must be > 5 characters).
// Disables the input and button while the agent is running to prevent
// duplicate submissions.

import { useState } from "react";

const TopicInput = ({ onStart, examples, error }) => {
  const [topic, setTopic] = useState("");
  const [validationError, setValidationError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!topic || topic.trim().length <= 5) {
      setValidationError("Please enter a topic longer than 5 characters.");
      return;
    }
    setValidationError("");
    setIsLoading(true);
    await onStart(topic.trim());
    setIsLoading(false);
  };

  return (
    <div className="input-screen">
      <div className="badge">
        <span className="pulse-dot" />
        Agentic AI · Multi-step LLM pipeline
      </div>

      <h1 className="main-title">
        AI Research
        <br />
        Agent
      </h1>
      <p className="subtitle">
        Enter any topic. The agent breaks it into focused sub-questions,
        generates insights, and produces a structured research report.
      </p>

      <div className="input-card">
        <div className="input-label">Research topic</div>
        <div className="input-wrap">
          <input
            className="topic-input"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            disabled={isLoading}
            placeholder="e.g. Future of renewable energy"
          />
          <button
            className="start-btn"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? "⏳ Working..." : "Start Research →"}
          </button>
        </div>

        {(validationError || error) && (
          <p className="error-msg">{validationError || error}</p>
        )}

        <div className="examples">
          <span className="examples-label">Try:</span>
          {examples.map((ex) => (
            <span
              key={ex}
              className="example-chip"
              onClick={() => setTopic(ex)}
            >
              {ex}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TopicInput;
