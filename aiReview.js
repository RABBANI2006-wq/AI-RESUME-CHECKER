// Optional: deeper review from Claude. The key stays in the browser and goes only to Anthropic.
// For production, call the API from your own backend instead of the browser.

export async function aiReview({ apiKey, resume, jobDescription }) {
  const prompt = `You are a senior technical recruiter. Review the resume below${
    jobDescription ? " against the job description" : ""
  }. Reply in plain text with these sections:
1. Overall impression (2 sentences)
2. Top 5 improvements (specific, with rewritten example bullets)
3. Missing skills or keywords${jobDescription ? " for this job" : ""}
4. One-line rewrite of the summary

RESUME:
${resume.slice(0, 12000)}
${jobDescription ? `\nJOB DESCRIPTION:\n${jobDescription.slice(0, 6000)}` : ""}`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API error ${res.status}: ${err.slice(0, 200)}`);
  }
  const data = await res.json();
  return data.content.map((b) => (b.type === "text" ? b.text : "")).join("\n");
}
