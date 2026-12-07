import { NextRequest } from "next/server";
import { proxyGet, proxyPost } from "../_lib/proxy";

export function GET() {
  return proxyGet("/config", "config");
}

export function POST(req: NextRequest) {
  return proxyPost("/config", req, "config");
}
