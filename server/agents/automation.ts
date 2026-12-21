// Hook payload markers that identify a worker, automation or reviewer.
// A missing marker never proves a primary user submission.
export function automated(data: Record<string, unknown>) {
  const { source } = data;
  return Boolean(
    data.agent_id ||
    data.worker_id ||
    data.is_automated ||
    data.is_reviewer ||
    (data.mode !== undefined && data.mode !== "interactive") ||
    (source !== undefined &&
      (typeof source !== "string" ||
        !["interactive", "startup", "resume"].includes(source))) ||
    data.subagent_id ||
    data.agent_type ||
    data.parent_session_id ||
    data.is_subagent ||
    data.non_interactive ||
    data.automation ||
    data.is_background ||
    data.is_background_agent ||
    data.automation_id ||
    data.is_headless ||
    data.is_automation ||
    data.is_non_interactive ||
    data.is_interactive === false ||
    data.interactive === false ||
    data.parent_id ||
    data.subagent_type ||
    data.reviewer_id ||
    (data.session_source !== undefined &&
      !["cli", "vscode", "interactive", "desktop"].includes(
        String(data.session_source),
      )),
  );
}
