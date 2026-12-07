import { proxyGet } from "../../../_lib/proxy";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ from: string; to: string }> },
) {
  const { from, to } = await params;
  return proxyGet(`/tfl/best-route/${from}/${to}`, "best route");
}
