import { it, expect, vi, afterEach } from "vitest";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("confirms single-use links without contacting Redis or sending mail", async () => {
  for (const [k, v] of Object.entries({
    JCAC_REDIS_URL: "https://mock.invalid",
    JCAC_REDIS_TOKEN: "mock",
    JCAC_STAFF_EMAIL: "staff@example.org",
    JCAC_DEMO_HASH: "a".repeat(64),
    JCAC_PUBLIC_ORIGIN: "https://example.org",
    JCAC_FROM: "test@example.org",
    RESEND_API_KEY: "mock",
  }))
    vi.stubEnv(k, v);
  const store = new Map();
  let token = "";
  vi.stubGlobal("fetch", async (url: any, opts: any) => {
    if (String(url).includes("resend.com")) {
      token = JSON.parse(opts.body).text.match(/token=([a-f0-9]+)/)[1];
      return { ok: true };
    }
    const [cmd, k, v, val] = JSON.parse(opts.body);
    let result = store.get(k) || null;
    if (cmd === "INCR") result = 1;
    if (cmd === "SET") {
      store.set(k, v);
      result = "OK";
    }
    if (cmd === "HSET") store.set(v, JSON.parse(val));
    if (cmd === "GETDEL") store.delete(k);
    return { ok: true, json: async () => ({ result }) };
  });
  const { default: account } = await import("../pages/api/account.js");
  async function send(body: any) {
    let status = 0;
    await account(
      {
        method: "POST",
        headers: {
          origin: "http://localhost",
          host: "localhost",
          "content-type": "application/json",
        },
        socket: { remoteAddress: "local" },
        body,
      },
      {
        setHeader() {},
        status(n: number) {
          status = n;
          return this;
        },
        json() {},
      },
    );
    return status;
  }
  for (const purpose of [
    "subscribe",
    "preferences",
    "unsubscribe",
    "verify",
    "reset",
  ]) {
    token = "";
    expect(await send({ purpose, email: "reader@example.org" })).toBe(200);
    expect(token).toHaveLength(64);
    const body = {
      purpose,
      token,
      frequency: "weekly",
      password: "new test password",
    };
    expect(await send(body)).toBe(200);
    expect(await send(body)).toBe(400);
  }
  expect(store.get("reader@example.org").frequency).toBe("off");
  expect(store.get("jcac:staff:verified")).toBe("staff@example.org");
  expect(store.get("jcac:staff:password")).toMatch(
    /^[a-f0-9]{64}\.[a-f0-9]{128}$/,
  );
});
