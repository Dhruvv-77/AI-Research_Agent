// useLLM.js
// Custom React hook that handles ALL LLM API communication for the app.
// No component or other file should ever call fetch() directly —
// everything goes through this hook. This keeps API logic in one place,
// making it easy to swap providers (Groq → OpenAI → Gemini) by editing
// only this file, with zero changes to any component.

import {
  subQuestionsPrompt,
  insightsPrompt,
  summaryPrompt,
} from "../prompts/prompts";

const API_KEY = process.env.REACT_APP_LLM_API_KEY;
const API_URL = "https://api.groq.com/openai/v1/chat/completions";

// callLLM — private base function, not exported.
// Sends a single prompt to the LLM and returns the raw text response.
// All three public functions below call this internally.
const callLLM = async (prompt) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(
      err.error?.message || "API call failed. Check your API key.",
    );
  }

  const data = await response.json();
  return data.choices[0].message.content;
};

// cleanJSON — strips markdown code fences that LLMs sometimes add
// even when explicitly told not to. e.g. ```json { ... } ```
// Without this, JSON.parse() would throw on otherwise valid responses.
const cleanJSON = (raw) =>
  raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

const useLLM = () => {
  // fetchSubQuestions
  // Step 1 of the agent pipeline.
  // Sends the user's topic to the LLM and parses the 3 sub-questions from JSON.
  // Throws a user-friendly error if the response structure is unexpected.
  const fetchSubQuestions = async (topic) => {
    const raw = await callLLM(subQuestionsPrompt(topic));
    try {
      const parsed = JSON.parse(cleanJSON(raw));
      if (!parsed.subQuestions || !Array.isArray(parsed.subQuestions)) {
        throw new Error("Bad structure");
      }
      return parsed.subQuestions;
    } catch {
      throw new Error(
        "AI returned unexpected format for sub-questions. Please retry.",
      );
    }
  };

  // fetchInsights
  // Step 2 of the agent pipeline — called once per sub-question (3 times total).
  // Runs sequentially (not in parallel) so the UI can show each card
  // completing one at a time, making the agent's progress visible.
  const fetchInsights = async (subQuestion) => {
    const raw = await callLLM(insightsPrompt(subQuestion));
    try {
      const parsed = JSON.parse(cleanJSON(raw));
      if (!parsed.insights || !Array.isArray(parsed.insights)) {
        throw new Error("Bad structure");
      }
      return parsed.insights;
    } catch {
      throw new Error(
        "AI returned unexpected format for insights. Please retry.",
      );
    }
  };

  // fetchSummary
  // Step 3 of the agent pipeline — the final synthesis call.
  // Formats all 9 insights into a readable block and sends them with the
  // original topic to get a cohesive 100-150 word executive summary.
  const fetchSummary = async (topic, allInsights) => {
    const insightText = allInsights
      .map(
        (item, i) =>
          `Sub-question ${i + 1}: ${item.subQuestion}\n- ${item.insights.join("\n- ")}`,
      )
      .join("\n\n");
    const raw = await callLLM(summaryPrompt(topic, insightText));
    return raw.trim();
  };

  return { fetchSubQuestions, fetchInsights, fetchSummary };
};

export default useLLM;
