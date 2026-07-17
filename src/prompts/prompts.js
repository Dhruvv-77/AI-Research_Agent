// prompts.js
// Stores all LLM prompt templates as named exported functions.
// Each function accepts dynamic values and returns the complete prompt string.
// Keeping prompts here (not in components or hooks) means they can be
// reviewed, tuned, and tested independently of any UI or API logic.


// subQuestionsPrompt
// Purpose: Decomposes a broad research topic into exactly 3 focused sub-questions.
// Why JSON-only: Enforcing strict JSON output makes the response directly
// parseable with JSON.parse() without any string manipulation. Free-form
// responses risk preamble text like "Sure! Here are..." that would break parsing.
export const subQuestionsPrompt = (topic) => `
You are an AI research assistant. Break the following research topic into exactly 3 focused sub-questions worth investigating.
Topic: "${topic}"
Respond ONLY with valid JSON. No explanation, no markdown, no code fences. Just raw JSON like this:
{"subQuestions": ["question 1", "question 2", "question 3"]}
`;


// insightsPrompt
// Purpose: Generates 3 key insights for a single sub-question.
// Why called separately per sub-question: Sequential calls let the UI show
// live progress — each card appears and fills in one at a time, making the
// agent's reasoning process visible to the user as it unfolds.
// Why JSON-only: Same reason as above — reliable parsing, no surprises.
export const insightsPrompt = (subQuestion) => `
You are a research analyst. For the following sub-question, generate exactly 3 key insights based on your knowledge.
Sub-question: "${subQuestion}"
Respond ONLY with valid JSON. No explanation, no markdown, no code fences. Just raw JSON like this:
{"subQuestion": "${subQuestion}", "insights": ["insight 1", "insight 2", "insight 3"]}
`;


// summaryPrompt
// Purpose: Synthesises all collected sub-questions and insights into a single
// cohesive 100-150 word executive summary for the entire research topic.
// Why plain text (not JSON): The summary is displayed directly as prose in the
// UI, so no parsing is needed. Asking for JSON here would add unnecessary
// structure around a single free-form string.
// Why 100-150 words: Short enough to be scannable, long enough to be meaningful.
export const summaryPrompt = (topic, allInsights) => `
You are a research editor. Write a cohesive executive summary of 100-150 words for the topic "${topic}".
Here are the collected insights:
${allInsights}
Write as flowing prose, not bullet points. Return ONLY the summary text, nothing else.
`;