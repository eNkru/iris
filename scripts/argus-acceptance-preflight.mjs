#!/usr/bin/env node
// Preflight for the Argus acceptance suite (`pnpm test:acceptance`).
//
// Fails fast with an actionable message and a distinct exit code before
// vitest starts, so a missing token or an unreachable/unhealthy Argus is not
// mistaken for a unit-test regression. The token is read from the environment
// and is never written to stdout, stderr, logs or child process arguments.

const DEFAULT_BASE_URL = "http://localhost:8000";
const DEFAULT_REQUEST_TIMEOUT_MS = 5_000;
const DEFAULT_HEALTH_TIMEOUT_MS = 60_000;
const POLL_INTERVAL_MS = 1_000;

const EXIT_OK = 0;
const EXIT_CONFIG = 2;
const EXIT_UNREACHABLE = 3;
const EXIT_UNHEALTHY = 4;

function writeErr(message) {
  process.stderr.write(`[argus-acceptance] ${message}\n`);
}

function parsePositiveInt(name, fallback) {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number.parseInt(raw, 10);
  if (!Number.isFinite(value) || value <= 0) {
    writeErr(`${name} must be a positive integer (got "${raw}").`);
    return null;
  }
  return value;
}

function describeNetworkError(error) {
  const cause = error && typeof error === "object" ? error.cause : undefined;
  if (cause && typeof cause === "object") {
    if (typeof cause.code === "string" && cause.code.length > 0) return cause.code;
    if (Array.isArray(cause.errors)) {
      for (const entry of cause.errors) {
        if (entry && typeof entry === "object" && typeof entry.code === "string") {
          return entry.code;
        }
      }
    }
  }
  return "network error";
}

function isTimeoutError(error) {
  return (
    error instanceof Error &&
    (error.name === "TimeoutError" || error.name === "AbortError")
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function checkHealth(baseUrl, requestTimeoutMs) {
  const response = await fetch(`${baseUrl}/health`, {
    signal: AbortSignal.timeout(requestTimeoutMs),
  });
  if (!response.ok) {
    return { healthy: false, detail: `HTTP ${response.status}` };
  }
  let body;
  try {
    body = await response.json();
  } catch {
    return { healthy: false, detail: "invalid JSON from /health" };
  }
  if (body && typeof body === "object" && body.status === "ok") {
    return { healthy: true, detail: "status=ok" };
  }
  const status =
    body && typeof body === "object" && "status" in body
      ? String(body.status)
      : "unknown";
  return { healthy: false, detail: `status=${status}` };
}

async function runPreflight() {
  const token = (process.env.ARGUS_API_TOKEN ?? "").trim();
  if (!token) {
    writeErr(
      "ARGUS_API_TOKEN is not set. Export the token matching one of argus's " +
        "ARGUS_API_TOKENS before running acceptance tests " +
        "(see docs/acceptance-testing.md). Never commit or echo the token.",
    );
    return EXIT_CONFIG;
  }

  const rawBaseUrl = (process.env.ARGUS_BASE_URL ?? "").trim() || DEFAULT_BASE_URL;
  let baseUrl;
  try {
    const parsed = new URL(rawBaseUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("unsupported protocol");
    }
    baseUrl = parsed.toString().replace(/\/+$/, "");
  } catch {
    writeErr(
      `ARGUS_BASE_URL is not a valid http(s) URL: "${rawBaseUrl}". ` +
        `Example: ${DEFAULT_BASE_URL}`,
    );
    return EXIT_CONFIG;
  }

  const requestTimeoutMs = parsePositiveInt(
    "ARGUS_HEALTH_REQUEST_TIMEOUT_MS",
    DEFAULT_REQUEST_TIMEOUT_MS,
  );
  if (requestTimeoutMs === null) return EXIT_CONFIG;

  const healthTimeoutMs = parsePositiveInt(
    "ARGUS_HEALTH_TIMEOUT_MS",
    DEFAULT_HEALTH_TIMEOUT_MS,
  );
  if (healthTimeoutMs === null) return EXIT_CONFIG;

  const deadline = Date.now() + healthTimeoutMs;
  let lastDetail = "no response";
  let attempt = 0;

  while (true) {
    attempt += 1;
    try {
      const result = await checkHealth(baseUrl, requestTimeoutMs);
      if (result.healthy) {
        process.stdout.write(
          `[argus-acceptance] Argus is healthy at ${baseUrl}/health — starting acceptance tests.\n`,
        );
        return EXIT_OK;
      }
      lastDetail = result.detail;
    } catch (error) {
      if (isTimeoutError(error)) {
        writeErr(
          `Argus health check timed out after ${requestTimeoutMs}ms at ${baseUrl}/health. ` +
            "The service may still be starting or the network path is blocked; " +
            "check argus logs and retry.",
        );
        return EXIT_UNHEALTHY;
      }
      if (attempt === 1) {
        writeErr(
          `Argus is unreachable at ${baseUrl}/health (${describeNetworkError(error)}). ` +
            "Start argus first (see the argus repo: ./dev.sh or docker compose up) " +
            "and verify ARGUS_BASE_URL.",
        );
        return EXIT_UNREACHABLE;
      }
      lastDetail = `network error (${describeNetworkError(error)})`;
    }

    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      writeErr(
        `Argus at ${baseUrl}/health did not become healthy within ${healthTimeoutMs}ms ` +
          `(last: ${lastDetail}). Check the argus service logs and ARGUS_BASE_URL.`,
      );
      return EXIT_UNHEALTHY;
    }
    await sleep(Math.min(POLL_INTERVAL_MS, remaining));
  }
}

runPreflight()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    writeErr(`Unexpected preflight error: ${message}`);
    process.exitCode = EXIT_UNHEALTHY;
  });
