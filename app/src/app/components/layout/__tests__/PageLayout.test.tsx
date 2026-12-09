import { render, screen } from "@testing-library/react";
import PageLayout from "../PageLayout";

describe("PageLayout", () => {
  it("renders the title and children", () => {
    render(
      <PageLayout title="Settings">
        <p>body</p>
      </PageLayout>,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Settings" }),
    ).toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
  });

  it("shows 'Last refreshed' only when a timestamp is given", () => {
    const { rerender } = render(<PageLayout title="T">x</PageLayout>);
    expect(screen.queryByText(/Last refreshed/)).not.toBeInTheDocument();

    rerender(
      <PageLayout title="T" lastRefreshTimeStamp="2026-01-01T10:20:30Z">
        x
      </PageLayout>,
    );
    expect(
      screen.getByText(/^Last refreshed: \d{2}:\d{2}:\d{2}$/),
    ).toBeInTheDocument();
  });

  it("shows the 4 nav links by default and hides them when disabled", () => {
    const { rerender } = render(<PageLayout title="T">x</PageLayout>);
    expect(
      screen.getAllByRole("link").map((a) => a.getAttribute("href")),
    ).toEqual(["/", "/settings", "/schedules", "/eink"]);

    rerender(
      <PageLayout title="T" showNavigation={false}>
        x
      </PageLayout>,
    );
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});
