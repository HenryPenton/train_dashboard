/** @jest-environment node */
import { NextRequest } from "next/server";
import { API_BASE, proxyGet, proxyPost } from "../proxy";

const response = (ok: boolean, payload: unknown = {}, status = 200) =>
  ({ ok, status, json: async () => payload }) as Response;

const mockFetch = (impl: jest.Mock) => {
  global.fetch = impl as unknown as typeof fetch;
  return impl;
};

const postRequest = (body: string) =>
  new NextRequest("http://localhost/api/x", { method: "POST", body });

beforeEach(() => {
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("proxyGet", () => {
  it("relays the backend JSON with status 200", async () => {
    const fetchMock = mockFetch(
      jest.fn().mockResolvedValue(response(true, { lines: [] })),
    );

    const res = await proxyGet("/tfl/line-status", "line status");

    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE}/tfl/line-status`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ lines: [] });
  });

  it("returns the backend's status with an error when the backend is not ok", async () => {
    mockFetch(jest.fn().mockResolvedValue(response(false, {}, 404)));

    const res = await proxyGet("/config", "config");

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: "Failed to fetch config from backend.",
    });
  });

  it("returns 500 when fetch throws", async () => {
    mockFetch(jest.fn().mockRejectedValue(new Error("down")));

    const res = await proxyGet("/config", "config");

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to fetch config." });
    expect(console.error).toHaveBeenCalled();
  });
});

describe("proxyPost", () => {
  it("forwards the body as a JSON POST and returns ok", async () => {
    const fetchMock = mockFetch(jest.fn().mockResolvedValue(response(true)));

    const res = await proxyPost("/config", postRequest('{"a":1}'), "config");

    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE}/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ a: 1 }),
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("returns the backend's status with status: error when the backend is not ok", async () => {
    mockFetch(jest.fn().mockResolvedValue(response(false, {}, 422)));

    const res = await proxyPost("/config", postRequest("{}"), "config");

    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ status: "error" });
  });

  it("returns 500 when the request body is not valid JSON", async () => {
    const fetchMock = mockFetch(jest.fn());

    const res = await proxyPost("/config", postRequest("{nope"), "config");

    expect(fetchMock).not.toHaveBeenCalled();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to save config." });
  });

  it("returns 500 when fetch throws", async () => {
    mockFetch(jest.fn().mockRejectedValue(new Error("down")));

    const res = await proxyPost("/schedules", postRequest("{}"), "schedules");

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to save schedules." });
  });
});

describe("API_BASE", () => {
  const original = process.env.SERVER_URL;

  afterEach(() => {
    if (original === undefined) delete process.env.SERVER_URL;
    else process.env.SERVER_URL = original;
  });

  // API_BASE is read when the module loads, so load a fresh copy per case.
  const loadApiBase = async () => {
    let base = "";
    await jest.isolateModulesAsync(async () => {
      base = (await import("../proxy")).API_BASE;
    });
    return base;
  };

  it("uses SERVER_URL when it is set", async () => {
    process.env.SERVER_URL = "http://api:9000";
    expect(await loadApiBase()).toBe("http://api:9000");
  });

  it("falls back to localhost:8000", async () => {
    delete process.env.SERVER_URL;
    expect(await loadApiBase()).toBe("http://localhost:8000");
  });
});
