import { proxyGet } from "../_lib/proxy";

export function GET() {
  return proxyGet("/tfl/line-status", "line status");
}
