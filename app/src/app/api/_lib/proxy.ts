import { NextRequest, NextResponse } from "next/server";

export const API_BASE = process.env.SERVER_URL || "http://localhost:8000";

/** Forward a GET to the backend API and relay its JSON body. */
export async function proxyGet(path: string, label: string) {
  try {
    const res = await fetch(`${API_BASE}${path}`);

    if (!res.ok) {
      return NextResponse.json(
        { error: `Failed to fetch ${label} from backend.` },
        { status: res.status },
      );
    }

    return NextResponse.json(await res.json());
  } catch (error) {
    console.error(`Error fetching ${label}:`, error);
    return NextResponse.json(
      { error: `Failed to fetch ${label}.` },
      { status: 500 },
    );
  }
}

/** Forward a JSON POST body to the backend API and report ok/error. */
export async function proxyPost(path: string, req: NextRequest, label: string) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(await req.json()),
    });

    if (res.ok) {
      return NextResponse.json({ status: "ok" });
    }
    return NextResponse.json({ status: "error" }, { status: res.status });
  } catch (error) {
    console.error(`Error saving ${label}:`, error);
    return NextResponse.json(
      { error: `Failed to save ${label}.` },
      { status: 500 },
    );
  }
}
