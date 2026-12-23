import path from "node:path";

const EXTS = new Set([".java", ".kt", ".kts", ".xml", ".gradle", ".yml", ".yaml", ".properties", ".php", ".rb", ".erb", ".cs", ".c", ".cc", ".cpp", ".h", ".hpp", ".go", ".ex", ".exs", ".heex", ".env", ".txt"]);
const BASENAMES = new Set(["dockerfile", "cmakelists.txt", "pom.xml", ".env"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (base === "package-lock.json" || base === "last-scan.json") return false;
  if (BASENAMES.has(base) || base.endsWith(".blade.php")) return true;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  const hashComment = ext === ".rb" || ext === ".yml" || ext === ".yaml" || ext === ".properties" || ext === ".ex" || ext === ".exs" || ext === ".env" || ext === ".txt";
  if (!hashComment && ext !== ".xml") src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => (hashComment ? line.replace(/(^|\s)#.*$/, "$1") : line.replace(/(^|[^:"'\\])\/\/.*$/, "$1")));
}

export function scanText(rawText, fileLabel = "Controllers/UsersController.cs") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };
  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/(?:FromSqlRaw|ExecuteSqlRaw)\s*\(\s*(?:\$"|[^)]*\+)/.test(code)) {
      push("DOTNET_EF_FROM_SQL_RAW_SQLI", "CRITICAL", i, 0,
        "Interpolated strings in EF Core FromSqlRaw/ExecuteSqlRaw bypass parameterization and create SQL injection.",
        "Switch to FromSqlInterpolated($\"...\") or pass SqlParameter arguments.");
    }
    if (/BinaryFormatter\b/.test(code)) {
      push("DOTNET_BINARY_FORMATTER_RCE", "CRITICAL", i, 0,
        "BinaryFormatter deserialization is inherently unsafe and leads to RCE.",
        "Migrate to System.Text.Json.");
    }
    if (/ServerCertificateCustomValidationCallback\s*=\s*[^;\n]*=>\s*true/.test(code)) {
      push("DOTNET_TLS_CERT_CALLBACK_BYPASS", "CRITICAL", i, 0,
        "Returning true unconditionally in ServerCertificateCustomValidationCallback disables TLS validation.",
        "Remove the custom bypass callback and trust valid CA certificates.");
    }
    if (/AllowAnyOrigin\s*\(\s*\)/.test(code) && /AllowCredentials\s*\(\s*\)/.test(lines.slice(i, i + 3).join(" "))) {
      push("DOTNET_CORS_ANY_ORIGIN_CREDENTIALS", "CRITICAL", i, 0,
        "AllowAnyOrigin().AllowCredentials() is an insecure CORS policy.",
        "Use WithOrigins(\"https://app.example.com\").AllowCredentials().");
    }
    if (/\[AllowAnonymous\]/.test(code) && /\[Http(?:Post|Put|Delete|Patch)/.test(lines.slice(Math.max(0, i - 1), i + 3).join(" "))) {
      push("DOTNET_ALLOW_ANONYMOUS_WRITE_ACTION", "HIGH", i, 0,
        "Applying [AllowAnonymous] to a POST/PUT/DELETE controller action exposes state mutations without auth.",
        "Enforce [Authorize] with explicit policies on mutating endpoints.");
    }
  }
  return findings;
}
