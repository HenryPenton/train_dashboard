import { act, renderHook, waitFor } from "@testing-library/react";
import { useMutation } from "../useMutation";

const response = (ok: boolean, payload: unknown = {}, status = 200) =>
  ({ ok, status, json: async () => payload }) as Response;

const mockFetch = (impl: jest.Mock) => {
  global.fetch = impl as unknown as typeof fetch;
  return impl;
};

const idle = { data: null, loading: false, error: null, success: false };

describe("useMutation", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useMutation("/api/x"));

    expect(result.current).toMatchObject(idle);
  });

  it("is loading while the request is pending", async () => {
    let resolve!: (r: Response) => void;
    mockFetch(jest.fn(() => new Promise<Response>((res) => (resolve = res))));
    const { result } = renderHook(() => useMutation("/api/x"));

    let pending!: Promise<unknown>;
    act(() => {
      pending = result.current.mutate({ a: 1 });
    });
    expect(result.current.loading).toBe(true);

    await act(async () => {
      resolve(response(true, { saved: true }));
      await pending;
    });
    expect(result.current.loading).toBe(false);
  });

  it("POSTs the variables as JSON by default", async () => {
    const fetchMock = mockFetch(jest.fn().mockResolvedValue(response(true)));
    const { result } = renderHook(() => useMutation("/api/x"));

    await act(() => result.current.mutate({ a: 1 }));

    expect(fetchMock).toHaveBeenCalledWith("/api/x", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ a: 1 }),
    });
  });

  it("uses options.method when given", async () => {
    const fetchMock = mockFetch(jest.fn().mockResolvedValue(response(true)));
    const { result } = renderHook(() =>
      useMutation("/api/x", { method: "PUT" }),
    );

    await act(() => result.current.mutate({ a: 1 }));

    expect(fetchMock.mock.calls[0][1].method).toBe("PUT");
  });

  it("sends no body when called without variables", async () => {
    const fetchMock = mockFetch(jest.fn().mockResolvedValue(response(true)));
    const { result } = renderHook(() => useMutation("/api/x"));

    await act(() => result.current.mutate());

    expect(fetchMock.mock.calls[0][1].body).toBeUndefined();
  });

  it("stores the data, calls onSuccess and returns the data on success", async () => {
    mockFetch(jest.fn().mockResolvedValue(response(true, { id: 7 })));
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useMutation("/api/x", { onSuccess }));

    let returned: unknown;
    await act(async () => {
      returned = await result.current.mutate({ a: 1 });
    });

    expect(returned).toEqual({ id: 7 });
    expect(onSuccess).toHaveBeenCalledWith({ id: 7 });
    expect(result.current).toMatchObject({
      data: { id: 7 },
      loading: false,
      error: null,
      success: true,
    });
  });

  it("sets the HTTP error, calls onError and rethrows when the response is not ok", async () => {
    mockFetch(jest.fn().mockResolvedValue(response(false, {}, 500)));
    const onError = jest.fn();
    const { result } = renderHook(() => useMutation("/api/x", { onError }));

    await act(async () => {
      await expect(result.current.mutate({ a: 1 })).rejects.toThrow(
        "HTTP error! status: 500",
      );
    });

    expect(onError).toHaveBeenCalledWith("HTTP error! status: 500");
    expect(result.current).toMatchObject({
      data: null,
      loading: false,
      error: "HTTP error! status: 500",
      success: false,
    });
  });

  it("falls back to a generic message when the thrown value is not an Error", async () => {
    mockFetch(jest.fn().mockRejectedValue("boom"));
    const { result } = renderHook(() => useMutation("/api/x"));

    await act(async () => {
      await expect(result.current.mutate()).rejects.toBe("boom");
    });

    expect(result.current.error).toBe("An error occurred");
  });

  it("reset clears the state", async () => {
    mockFetch(jest.fn().mockResolvedValue(response(true, { id: 7 })));
    const { result } = renderHook(() => useMutation("/api/x"));
    await act(() => result.current.mutate());
    await waitFor(() => expect(result.current.success).toBe(true));

    act(() => result.current.reset());

    expect(result.current).toMatchObject(idle);
  });
});
