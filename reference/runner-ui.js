// Native runner results are real local measurements, never grading verdicts.
const statuses = {
  completed: "Completed",
  compile_error: "Compilation error",
  runtime_error: "Runtime error",
  timed_out: "Time limit exceeded",
  output_limit: "Output limit exceeded",
  cancelled: "Cancelled",
  compiler_missing: "Compiler not found",
  infrastructure_error: "Runner error"
};
export function formatRunResult(result) {
  if (!result || typeof result !== "object") return "Runner returned an invalid result.";
  const lines = [statuses[result.status] || "Unknown runner result", result.message || ""];
  if (result.compiler) lines.push("Compiler: " + result.compiler);
  if (result.compileMs != null) lines.push("Compile: " + result.compileMs + " ms");
  if (result.runMs != null) lines.push("Run: " + result.runMs + " ms");
  if (result.exitCode != null) lines.push("Exit code: " + result.exitCode);
  const section = (label, content) => {
    if (content) lines.push("", label + ":", String(content));
  };
  section("Compiler stdout", result.compileStdout);
  section("Compiler diagnostics", result.compileStderr);
  section("Stdout", result.stdout);
  section("Stderr", result.stderr);
  if (result.status === "completed" && !result.stdout && !result.stderr) lines.push("", "(No program output)");
  return lines.filter((line, i) => line !== "" || i > 1).join("\n");
}
