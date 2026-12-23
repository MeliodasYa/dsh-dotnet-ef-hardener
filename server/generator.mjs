function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}
export function generate({ input = "origin=https://app.example.com maxBodyMb=5" } = {}) {
  const kv = parseKv(input);
  const origin = kv.origin || "https://app.example.com";
  const maxBodyMb = Number(kv.maxBodyMb || 5);
  if (!origin.startsWith("https://") || origin.includes("*") || !Number.isInteger(maxBodyMb) || maxBodyMb < 1 || maxBodyMb > 100) {
    return { ok: false, error: "origin must be explicit https:// and maxBodyMb must be 1..100." };
  }
  const lines = [
    "builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = " + (maxBodyMb * 1024 * 1024) + ");",
    "builder.Services.AddCors(o => o.AddPolicy(\"Strict\", p => p.WithOrigins(" + JSON.stringify(origin) + ").AllowCredentials().WithMethods(\"GET\", \"POST\", \"PUT\", \"DELETE\")));",
    "app.UseHsts();",
    "app.UseHttpsRedirection();",
    "app.UseCors(\"Strict\");",
    "app.UseAuthentication();",
    "app.UseAuthorization();",
  ];
  return { ok: true, origin, maxBodyMb, code: lines.join("\n") + "\n" };
}
