import { act, renderHook, waitFor } from "@testing-library/react";
import { useFetch } from "../useFetch";

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
};

const deferred = <T>(): Deferred<T> => {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const okResponse = (payload: unknown) =>
  ({ ok: true, json: async () => payload }) as Response;

const mockFetch = (impl: jest.Mock) => {
  global.fetch = impl as unknown as typeof fetch;
  return impl;
};

const signalOf = (fetchMock: jest.Mock, call = 0): AbortSignal =>
  fetchMock.mock.calls[call][1].signal;

describe("useFetch", () => {
  it("returns an idle state and does not fetch when url is null", () => {
    const fetchMock = mockFetch(jest.fn());

    const { result } = renderHook(() => useFetch(null));

    expect(result.current).toEqual({ data: null, loading: false, error: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("is loading while the request is pending", () => {
    const fetchMock = mockFetch(
      jest.fn().mockReturnValue(deferred<Response>().promise),
    );

    const { result } = renderHook(() => useFetch("/api/a"));

    expect(result.current).toEqual({ data: null, loading: true, error: null });
    expect(fetchMock).toHaveBeenCalledWith("/api/a", {
      signal: expect.any(AbortSignal),
    });
  });

  it("returns the data on success", async () => {
    const payload = { hello: "world" };
    mockFetch(jest.fn().mockResolvedValue(okResponse(payload)));

    const { result } = renderHook(() => useFetch<typeof payload>("/api/a"));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual(payload);
    expect(result.current.error).toBeNull();
  });

  it("returns an HTTP error when the response is not ok", async () => {
    mockFetch(jest.fn().mockResolvedValue({ ok: false, status: 500 }));

    const { result } = renderHook(() => useFetch("/api/a"));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("HTTP error! status: 500");
    expect(result.current.data).toBeNull();
  });

  it("returns the error message when fetch rejects", async () => {
    mockFetch(jest.fn().mockRejectedValue(new Error("network down")));

    const { result } = renderHook(() => useFetch("/api/a"));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("network down");
    expect(result.current.data).toBeNull();
  });

  it("ignores AbortError rejections", async () => {
    const abortError = new Error("aborted");
    abortError.name = "AbortError";
    mockFetch(jest.fn().mockRejectedValue(abortError));

    const { result } = renderHook(() => useFetch("/api/a"));
    await act(async () => {});

    expect(result.current).toEqual({ data: null, loading: true, error: null });
  });

  it("aborts the request on unmount and ignores a late response", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const pending = deferred<Response>();
    const fetchMock = mockFetch(jest.fn().mockReturnValue(pending.promise));

    const { unmount } = renderHook(() => useFetch("/api/a"));
    const signal = signalOf(fetchMock);
    expect(signal.aborted).toBe(false);

    unmount();
    expect(signal.aborted).toBe(true);

    await act(async () => {
      pending.resolve(okResponse({ late: true }));
    });
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it("resets to loading and hides the old error when the url changes", async () => {
    const second = deferred<Response>();
    const fetchMock = mockFetch(
      jest
        .fn()
        .mockRejectedValueOnce(new Error("first failed"))
        .mockReturnValueOnce(second.promise),
    );

    const { result, rerender } = renderHook(({ url }) => useFetch(url), {
      initialProps: { url: "/api/a" },
    });
    await waitFor(() => expect(result.current.error).toBe("first failed"));

    rerender({ url: "/api/b" });
    expect(result.current).toEqual({ data: null, loading: true, error: null });
    expect(signalOf(fetchMock, 0).aborted).toBe(true);
    expect(fetchMock).toHaveBeenLastCalledWith("/api/b", {
      signal: expect.any(AbortSignal),
    });

    await act(async () => {
      second.resolve(okResponse({ from: "b" }));
    });
    expect(result.current).toEqual({
      data: { from: "b" },
      loading: false,
      error: null,
    });
  });

  it("ignores a stale response from a previous url", async () => {
    const first = deferred<Response>();
    const second = deferred<Response>();
    mockFetch(
      jest
        .fn()
        .mockReturnValueOnce(first.promise)
        .mockReturnValueOnce(second.promise),
    );

    const { result, rerender } = renderHook(({ url }) => useFetch(url), {
      initialProps: { url: "/api/a" },
    });
    rerender({ url: "/api/b" });

    await act(async () => {
      first.resolve(okResponse({ from: "a" }));
    });

    expect(result.current).toEqual({ data: null, loading: true, error: null });
  });
});
