// App.jsx
// Root component and pipeline orchestrator.
// Manages all application state and drives the 3-step agent workflow:
//   Step 1 → fetchSubQuestions   (planning)
//   Step 2 → fetchInsights x3    (execution, sequential)
//   Step 3 → fetchSummary        (synthesis)
// Renders either the input screen or the results screen based on `phase`.

import { useState } from "react";
import "./App.css";
import TopicInput from "./components/TopicInput";
import AgentProgress from "./components/AgentProgress";
import SubQuestionCard from "./components/SubQuestionCard";
import ExecutiveSummary from "./components/ExecutiveSummary";
import useLLM from "./hooks/useLLM";

const EXAMPLES = [
  "Quantum computing",
  "Climate change",
  "Gene editing ethics",
  "Space colonisation",
];

const App = () => {
  const [phase, setPhase] = useState("input"); // 'input' | 'researching' | 'done'
  const [topic, setTopic] = useState("");
  const [insightResults, setInsightResults] = useState([]); // [{subQuestion, insights, status}]
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [isDark, setIsDark] = useState(true);

  const { fetchSubQuestions, fetchInsights, fetchSummary } = useLLM();

  // toggleTheme — switches between dark and light mode by toggling
  // the 'light' class on document.body. All color changes are handled
  // via CSS selectors in App.css using body.light overrides.
  const toggleTheme = () => {
    setIsDark((prev) => {
      document.body.classList.toggle("light", prev);
      return !prev;
    });
  };

  // runAgent — core pipeline function.
  // Orchestrates the full 3-step agentic workflow sequentially.
  // Uses a for loop with await (not Promise.all) so each sub-question
  // card completes visibly before the next one starts.
  const runAgent = async (inputTopic) => {
    setTopic(inputTopic);
    setPhase("researching");
    setError("");
    setInsightResults([]);
    setSummary("");

    try {
      // Step 1: decompose topic into 3 sub-questions
      const subQs = await fetchSubQuestions(inputTopic);

      // Show all 3 cards immediately so the user sees the agent's plan
      setInsightResults(
        subQs.map((sq, i) => ({
          subQuestion: sq,
          insights: null,
          status: i === 0 ? "loading" : "pending",
        })),
      );

      // Step 2: fetch insights for each sub-question one at a time
      const results = [];
      for (let i = 0; i < subQs.length; i++) {
        setInsightResults((prev) =>
          prev.map((r, idx) => ({
            ...r,
            status: idx === i ? "loading" : idx < i ? "done" : "pending",
          })),
        );

        const insights = await fetchInsights(subQs[i]);

        setInsightResults((prev) =>
          prev.map((r, idx) => {
            if (idx === i) return { ...r, insights, status: "done" };
            if (idx === i + 1) return { ...r, status: "loading" };
            return r;
          }),
        );

        results.push({ subQuestion: subQs[i], insights });
      }

      // Step 3: synthesise all insights into an executive summary
      const exec = await fetchSummary(inputTopic, results);
      setSummary(exec);
      setPhase("done");
    } catch (err) {
      setError(err.message || "Something went wrong. Please retry.");
      setPhase("input");
    }
  };

  // handleReset — clears all state and returns to the input screen
  // without a page refresh, preserving the SPA experience.
  const handleReset = () => {
    setPhase("input");
    setTopic("");
    setInsightResults([]);
    setSummary("");
    setError("");
  };

  // handleCopy — serialises the full report to plain text and writes
  // it to the clipboard so the user can paste it anywhere.
  const handleCopy = () => {
    const text =
      insightResults
        .map(
          (r) =>
            `${r.subQuestion}\n${r.insights.map((i) => "• " + i).join("\n")}`,
        )
        .join("\n\n") + `\n\nExecutive Summary:\n${summary}`;
    navigator.clipboard.writeText(text).then(() => alert("Copied!"));
  };

  const doneCount = insightResults.filter((r) => r.status === "done").length;

  return (
    <div className="app">
      <div className="bg-orb orb1" />
      <div className="bg-orb orb2" />

      {/* Theme toggle — fixed top-right, visible on all screens */}
      <button className="theme-toggle" onClick={toggleTheme}>
        {isDark ? "☀ Light" : "☾ Dark"}
      </button>

      {/* Input screen — shown only before research starts */}
      {phase === "input" && (
        <TopicInput onStart={runAgent} examples={EXAMPLES} error={error} />
      )}

      {/* Results screen — shown during and after research */}
      {(phase === "researching" || phase === "done") && (
        <div className="results-screen">
          <button className="back-btn" onClick={handleReset}>
            ← New research
          </button>

          <div className="results-topic">{topic}</div>
          <div className="status-bar">
            <span
              className={`status-dot ${phase === "researching" ? "loading" : ""}`}
            />
            <span>
              {phase === "researching"
                ? `Processing sub-question ${doneCount + 1} of 3...`
                : `Research complete · 3 sub-questions · 9 insights`}
            </span>
          </div>

          {/* AgentProgress: shows which pipeline step is currently active */}
          <AgentProgress insightResults={insightResults} phase={phase} />

          {/* One SubQuestionCard per sub-question, updates live as status changes */}
          {insightResults.map((result, i) => (
            <SubQuestionCard key={i} result={result} index={i} />
          ))}

          {/* ExecutiveSummary only renders after all 3 insight calls complete */}
          {summary && (
            <ExecutiveSummary
              summary={summary}
              onCopy={handleCopy}
              onReset={handleReset}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default App;
