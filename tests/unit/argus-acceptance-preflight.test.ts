import { spawn } from "node:child_process";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const PREFLIGHT_SCRIPT = resolve(
  import.meta.dirname,
  "../../scripts/argus-acceptance-preflight.mjs",
);
const SENTINEL_TOKEN = "acceptance-sentinel-token-do-not-print";

type PreflightResult = {
  code: number | null;
  stdout: string;
  stderr: string;
};

function runPreflight(
  overrides: Record<string, string | undefined>,
  timeoutMs = 10_000,
): Promise<PreflightResult> {
  return new Promise((resolvePromise, reject) => {
    const env: NodeJS.ProcessEnv = { ...process.env };
    delete env.ARGUS_API_TOKEN;
    delete env.ARGUS_BASE_URL;
    delete env.ARGUS_HEALTH_TIMEOUT_MS;
    delete env.ARGUS_HEALTH_REQUEST_TIMEOUT_MS;
    for (const [key, value] of Object.entries(overrides)) {
      if (value === undefined) delete env[key];
      else env[key] = value;
    }

    const child = spawn(process.execPath, [PREFLIGHT_SCRIPT], {
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
    });

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`preflight timed out; stderr=${stderr}`));
    }, timeoutMs);

    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolvePromise({ code, stdout, stderr });
    });
  });
}

async function startServer(
  handler: (req: IncomingMessage, res: ServerResponse) => void,
): Promise<{ server: Server; url: string }> {
  const server = createServer(handler);
  await new Promise<void>((resolveListen) => {
    server.listen(0, "127.0.0.1", resolveListen);
  });
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("unexpected server address");
  }
  return { server, url: `http://127.0.0.1:${address.port}` };
}

async function closeServer(server: Server): Promise<void> {
  server.closeAllConnections();
  await new Promise<void>((resolveClose, rejectClose) => {
    server.close((error) => (error ? rejectClose(error) : resolveClose()));
  });
}

async function freePortUrl(): Promise<string> {
  const { server, url } = await startServer((_req, res) => {
    res.end();
  });
  await closeServer(server);
  return url;
}

describe("argus acceptance preflight", () => {
  it("fails clearly when ARGUS_API_TOKEN is missing", async () => {
    const result = await runPreflight({ ARGUS_BASE_URL: "http://127.0.0.1:1" });

    expect(result.code).toBe(2);
    expect(result.stderr).toContain("ARGUS_API_TOKEN is not set");
    expect(result.stdout).toBe("");
  });

  it("rejects an invalid ARGUS_BASE_URL without echoing the token", async () => {
    const result = await runPreflight({
      ARGUS_API_TOKEN: SENTINEL_TOKEN,
      ARGUS_BASE_URL: "not-a-url",
    });

    expect(result.code).toBe(2);
    expect(result.stderr).toContain("ARGUS_BASE_URL is not a valid");
    expect(`${result.stdout}${result.stderr}`).not.toContain(SENTINEL_TOKEN);
  });

  it("reports an unreachable Argus with exit code 3", async () => {
    const result = await runPreflight({
      ARGUS_API_TOKEN: SENTINEL_TOKEN,
      ARGUS_BASE_URL: await freePortUrl(),
    });

    expect(result.code).toBe(3);
    expect(result.stderr).toContain("Argus is unreachable");
    expect(`${result.stdout}${result.stderr}`).not.toContain(SENTINEL_TOKEN);
  });

  it("reports a health request timeout with exit code 4", async () => {
    const { server, url } = await startServer(() => {
      // Never respond: the preflight request timeout must fire.
    });
    try {
      const result = await runPreflight({
        ARGUS_API_TOKEN: SENTINEL_TOKEN,
        ARGUS_BASE_URL: url,
        ARGUS_HEALTH_REQUEST_TIMEOUT_MS: "100",
        ARGUS_HEALTH_TIMEOUT_MS: "400",
      });

      expect(result.code).toBe(4);
      expect(result.stderr).toContain("timed out");
      expect(`${result.stdout}${result.stderr}`).not.toContain(SENTINEL_TOKEN);
    } finally {
      await closeServer(server);
    }
  });

  it("reports an unhealthy Argus once the health budget expires", async () => {
    const { server, url } = await startServer((_req, res) => {
      res.statusCode = 503;
      res.end("starting");
    });
    try {
      const result = await runPreflight({
        ARGUS_API_TOKEN: SENTINEL_TOKEN,
        ARGUS_BASE_URL: url,
        ARGUS_HEALTH_REQUEST_TIMEOUT_MS: "100",
        ARGUS_HEALTH_TIMEOUT_MS: "300",
      });

      expect(result.code).toBe(4);
      expect(result.stderr).toContain("did not become healthy within 300ms");
      expect(result.stderr).toContain("HTTP 503");
      expect(`${result.stdout}${result.stderr}`).not.toContain(SENTINEL_TOKEN);
    } finally {
      await closeServer(server);
    }
  });

  it("passes on a healthy Argus without printing the token or sending it", async () => {
    const receivedAuth: Array<string | undefined> = [];
    const { server, url } = await startServer((req, res) => {
      receivedAuth.push(req.headers.authorization);
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ status: "ok" }));
    });
    try {
      const result = await runPreflight({
        ARGUS_API_TOKEN: SENTINEL_TOKEN,
        ARGUS_BASE_URL: url,
      });

      expect(result.code).toBe(0);
      expect(result.stdout).toContain("Argus is healthy");
      expect(`${result.stdout}${result.stderr}`).not.toContain(SENTINEL_TOKEN);
      expect(receivedAuth).toEqual([undefined]);
    } finally {
      await closeServer(server);
    }
  });
});
