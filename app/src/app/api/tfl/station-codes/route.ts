import { NextRequest } from "next/server";
import { proxyGet } from "../../_lib/proxy";

export function GET(request: NextRequest) {
  const station_type =
    request.nextUrl.searchParams.get("station_type") || "naptan";
  const query = new URLSearchParams({ station_type });
  return proxyGet(`/tfl/station-codes?${query}`, "TfL station codes");
}
