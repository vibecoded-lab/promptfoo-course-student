// Stage 3.5: a SCRIPTED grader, not a model. It replies with whatever grade is embedded in the
// candidate after the marker SCRIPTED_GRADE, so we can observe how Promptfoo turns {pass, score}
// plus threshold into a result. Never use it to judge real answers.
function promptText(prompt) {
  try {
    const messages = JSON.parse(prompt);
    if (Array.isArray(messages)) return messages.map((m) => String(m.content)).join("\n");
  } catch {
    // a plain string prompt is used as is
  }
  return String(prompt);
}

export default class ScriptedJudge {
  id() {
    return "scripted-judge";
  }

  async callApi(prompt) {
    const marker = "SCRIPTED_GRADE";
    const text = promptText(prompt);
    const at = text.lastIndexOf(marker);
    if (at < 0) return { error: "scripted-judge: no SCRIPTED_GRADE marker in the grading prompt" };
    return { output: text.slice(at + marker.length).split("</Output>")[0].trim() };
  }
}
