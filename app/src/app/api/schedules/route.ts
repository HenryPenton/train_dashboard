import { NextRequest } from "next/server";
import { proxyGet, proxyPost } from "../_lib/proxy";

export function GET() {
  return proxyGet("/schedules", "schedules");
}

export function POST(req: NextRequest) {
  return proxyPost("/schedules", req, "schedules");
}
