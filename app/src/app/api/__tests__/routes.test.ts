/** @jest-environment node */
import { NextRequest } from "next/server";
import { proxyGet, proxyPost } from "../_lib/proxy";
import * as config from "../config/route";
import * as schedules from "../schedules/route";
import * as lineStatus from "../line-status/route";
import * as stationCodes from "../tfl/station-codes/route";
import * as arrivals from "../arrivals/[stationId]/route";
import * as bestRoute from "../best-route/[from]/[to]/route";
import * as departures from "../departures/[from]/to/[to]/route";

jest.mock("../_lib/proxy");

const request = (url = "http://localhost/api/x") => new NextRequest(url);
const params = <T>(p: T) => ({ params: Promise.resolve(p) });

afterEach(() => {
  jest.clearAllMocks();
});

describe("API routes", () => {
  it.each([
    ["config GET", () => config.GET(), "/config", "config"],
    ["schedules GET", () => schedules.GET(), "/schedules", "schedules"],
    [
      "line-status GET",
      () => lineStatus.GET(),
      "/tfl/line-status",
      "line status",
    ],
    [
      "arrivals GET",
      () => arrivals.GET(request(), params({ stationId: "940GZZLUOXC" })),
      "/tfl/arrivals/940GZZLUOXC",
      "arrivals",
    ],
    [
      "best-route GET",
      () => bestRoute.GET(request(), params({ from: "A1", to: "B2" })),
      "/tfl/best-route/A1/B2",
      "best route",
    ],
    [
      "departures GET",
      () => departures.GET(request(), params({ from: "PAD", to: "RDG" })),
      "/rail/departures/PAD/to/RDG",
      "departures",
    ],
  ])("%s proxies to %s", async (_name, handler, path, label) => {
    await handler();
    expect(proxyGet).toHaveBeenCalledWith(path, label);
  });

  it.each([
    ["config POST", config.POST, "/config", "config"],
    ["schedules POST", schedules.POST, "/schedules", "schedules"],
  ])("%s forwards the request to %s", (_name, handler, path, label) => {
    const req = request();
    handler(req);
    expect(proxyPost).toHaveBeenCalledWith(path, req, label);
  });

  it("tfl/station-codes defaults station_type to naptan", () => {
    stationCodes.GET(request("http://localhost/api/tfl/station-codes"));
    expect(proxyGet).toHaveBeenCalledWith(
      "/tfl/station-codes?station_type=naptan",
      "TfL station codes",
    );
  });

  it("tfl/station-codes passes station_type through", () => {
    stationCodes.GET(
      request("http://localhost/api/tfl/station-codes?station_type=tube"),
    );
    expect(proxyGet).toHaveBeenCalledWith(
      "/tfl/station-codes?station_type=tube",
      "TfL station codes",
    );
  });
});
