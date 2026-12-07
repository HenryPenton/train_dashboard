import { proxyGet } from "../../_lib/proxy";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ stationId: string }> },
) {
  const { stationId } = await params;
  return proxyGet(`/tfl/arrivals/${stationId}`, "arrivals");
}
