import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

/**
 * Tests for the dependency-free SVG price chart (replaces recharts).
 *
 * The chart reads its range from the URL (React Router `useSearchParams`) and
 * localises strings via `useI18n`, so both are provided/wrapped here. Width
 * measurement goes through `ResizeObserver`, which jsdom does not implement —
 * we stub it to report a fixed 800px content box so the scales have a concrete
 * size to compute against.
 */

vi.mock("../../apps/web/src/lib/i18n", () => ({
  useI18n: () => ({
    t: (key: string, vars?: Record<string, string | number>) => {
      const translations: Record<string, string> = {
        "chart.empty": "No price changes in the selected period.",
        "chart.emptyHint": "Readings are only recorded when the price changes.",
        "chart.range": "Range",
        "chart.rangeAria": "Chart range",
        "chart.ariaLabel": "Daily price trend chart",
        "chart.7d": "7 days",
        "chart.30d": "30 days",
        "chart.all": "All",
        "chart.price": "Price",
        "chart.priceWithCurrency": "Price ({currency})",
        "chart.lowTag": "all-time low {price} · {date}",
        "chart.aboveLow": "{percent} above the all-time low",
        "chart.atLow": "at the all-time low",
        "chart.alertAt": "alert at {price}",
        "chart.now": "now {price}",
      };
      const template = translations[key] ?? key;
      if (!vars) return template;
      return template.replace(/\{(\w+)\}/g, (_, name: string) =>
        vars[name] === undefined ? `{${name}}` : String(vars[name]),
      );
    },
    lang: "en",
    setLang: () => {},
    mounted: true,
  }),
}));

const { PriceChart } = await import("../../apps/web/src/components/price-chart");

const MS_PER_DAY = 86_400_000;
const now = Date.now();
// Readings within the last few days so `fillDailyGaps` (which always fills up
// to "today") produces a small, bounded series in the test.
const reading = (daysAgo: number, price: number) => ({
  id: `r${daysAgo}`,
  productId: "p1",
  price,
  currency: "USD",
  checkedAt: new Date(now - daysAgo * MS_PER_DAY),
});
const history = [reading(3, 100), reading(1, 120), reading(0, 110)];

class ResizeObserverMock {
  private callback: ResizeObserverCallback;
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }
  observe() {
    this.callback(
      [{ contentRect: { width: 800 } } as ResizeObserverEntry],
      this as unknown as ResizeObserver,
    );
  }
  unobserve() {}
  disconnect() {}
}

function renderChart(
  historyValue: readonly unknown[] = history,
  alertPrice: number | null = null,
  fallbackPrice: number | null = null,
  fallbackCheckedAt: Date | null = null,
) {
  return render(
    <MemoryRouter>
      <PriceChart
        history={historyValue as never}
        currency={null}
        alertPrice={alertPrice}
        fallbackPrice={fallbackPrice}
        fallbackCheckedAt={fallbackCheckedAt}
      />
    </MemoryRouter>,
  );
}

/** Day labels on the X axis, e.g. "Nov 22" — one per visible tick. */
function dayTicks(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("svg text"))
    .map((node) => node.textContent ?? "")
    .filter((text) => /^[A-Z][a-z]{2} \d{1,2}$/.test(text));
}

describe("PriceChart", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", ResizeObserverMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders an inline SVG chart instead of recharts", () => {
    const { container } = renderChart();

    expect(container.querySelector("svg")).not.toBeNull();
    expect(container.querySelector(".recharts-responsive-container")).toBeNull();

    // One stepped area fill + one stroke line = at least two `<path>`s.
    const paths = container.querySelectorAll("svg path");
    expect(paths.length).toBeGreaterThanOrEqual(2);
  });

  it("keeps the 7d/30d/all range selector", () => {
    renderChart();

    expect(screen.getByRole("button", { name: "7 days" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "30 days" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
  });

  it("shows the hovered point price and label in a tooltip", () => {
    const { container } = renderChart();
    const svg = container.querySelector("svg");
    if (!svg) throw new Error("expected an <svg> to render");

    expect(screen.queryByTestId("chart-tooltip")).not.toBeInTheDocument();

    // x = LEFT padding (96) is the first (from day -3) gap-filled point,
    // whose forward-filled price is 100.
    fireEvent.mouseMove(svg, { clientX: 96, clientY: 20 });

    const tooltip = screen.getByTestId("chart-tooltip");
    expect(tooltip).toHaveTextContent("100.00");
    expect(tooltip).toHaveTextContent("Price");
  });

  it("marks the latest price with a \"now\" label", () => {
    renderChart();

    expect(screen.getByText("now 110.00")).toBeInTheDocument();
  });

  it("marks the all-time low at the point where the price reached it", () => {
    // 120 for a week, a two-day dip to 100, back to 120, now 110: the low is a
    // point on the line, not a level to draw across the whole plot.
    const { container } = renderChart([
      reading(8, 120),
      reading(6, 100),
      reading(4, 120),
      reading(0, 110),
    ]);

    const ring = container.querySelector('svg circle[stroke="var(--text-muted)"]');
    expect(ring).not.toBeNull();
    // Drawn at the dip: on the lowest level of the series, and not pinned to
    // the left edge of the plot.
    const ringY = Number(ring?.getAttribute("cy"));
    const series = container.querySelectorAll("svg path")[1];
    const seriesYs = [...(series?.getAttribute("d") ?? "").matchAll(/[\d.]+ ([\d.]+)/g)].map(
      (match) => Number(match[1]),
    );
    expect(ringY).toBeCloseTo(Math.max(...seriesYs), 1);
    expect(Number(ring?.getAttribute("cx"))).toBeGreaterThan(96);
    // No horizontal reference line for the low any more (only the alert gets one).
    expect(container.querySelectorAll('svg line[stroke-dasharray="5 4"]')).toHaveLength(0);
    // The label carries both the value and when it happened.
    expect(screen.getByText(/^all-time low 100\.00 · /)).toBeInTheDocument();
  });

  it("does not stretch the Y-axis down to a low outside the selected range", () => {
    // The 82 low is 60 days old, i.e. outside the default 30-day window, so the
    // price visible in the window is flat at 249 and the axis must stay there.
    const { container } = renderChart([
      reading(90, 249),
      reading(60, 82),
      reading(58, 249),
    ]);

    expect(screen.queryByText("82.00")).not.toBeInTheDocument();
    // The off-chart tag reports the level instead, with a chevron marker.
    expect(container.querySelector('svg path[fill="var(--text-muted)"]')).not.toBeNull();
    expect(screen.getByText(/^all-time low 82\.00 · /)).toBeInTheDocument();
  });

  it("reports the distance from the all-time low as text under the chart", () => {
    renderChart();

    // 110 now against a 100 low.
    expect(screen.getByText(/10% above the all-time low/)).toBeInTheDocument();
  });

  it("drops the separate \"now\" label when the price is at its all-time low", () => {
    const { container } = renderChart([reading(5, 120), reading(1, 100)]);

    // The low marker sits on the latest price, so a second marker and label in
    // the same corner would only collide with it.
    const labels = [...container.querySelectorAll("svg text")].map(
      (node) => node.textContent ?? "",
    );
    expect(labels.filter((text) => text.startsWith("now "))).toHaveLength(0);
    expect(screen.getByText(/^all-time low 100\.00 · /)).toBeInTheDocument();
    expect(screen.getByText(/at the all-time low/)).toBeInTheDocument();
  });

  it("does not stretch a sub-percent move across the whole plot", () => {
    const { container } = renderChart([
      reading(5, 100),
      reading(4, 99.6),
      reading(2, 100),
    ]);

    // Y-domain floor (4% of the price level): 100 → 99.6 must stay a small
    // step, not a cliff that suggests a crash.
    const series = container.querySelectorAll("svg path")[1];
    const ys = [...(series?.getAttribute("d") ?? "").matchAll(/[\d.]+ ([\d.]+)/g)].map(
      (match) => Number(match[1]),
    );
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(252 * 0.35);
  });

  it("draws an alert reference line when the product has a fall threshold", () => {
    const { container } = renderChart(history, 95);

    expect(screen.getByText("alert at 95.00")).toBeInTheDocument();
    // One dashed reference line: the alert threshold. The low is a marker.
    const dashed = container.querySelectorAll('svg line[stroke-dasharray="5 4"]');
    expect(dashed).toHaveLength(1);
  });

  it("omits the alert line when no fall threshold is configured", () => {
    renderChart(history, null);

    expect(screen.queryByText(/^alert at/)).not.toBeInTheDocument();
  });

  it("includes the reference lines in the image label for screen readers", () => {
    renderChart(history, 95);

    const label = screen.getByRole("img").getAttribute("aria-label") ?? "";
    expect(label).toContain("Daily price trend chart");
    expect(label).toContain("all-time low 100.00");
    expect(label).toContain("alert at 95.00");
    expect(label).toContain("10% above the all-time low");
  });

  it("carries the last known price into the selected window when it has not changed recently", () => {
    const oldReading = reading(90, 249);
    const { container } = renderChart([oldReading]);

    // No reading fell within the default 30-day window, but the price is still
    // known. The prior change point seeds a flat series across the window.
    expect(container.querySelector("svg")).not.toBeNull();
    expect(screen.getByText("now 249.00")).toBeInTheDocument();
    expect(
      screen.queryByText("No price changes in the selected period."),
    ).not.toBeInTheDocument();
  });

  it("spans the whole window for a legacy row whose creation date is known", () => {
    const created = new Date(Date.now() - 45 * MS_PER_DAY);
    const { container } = renderChart([], null, 249, created);

    // A point dated "now" alone would collapse the X axis to a single tick.
    // Seeding at createdAt (the semantics of insert-on-change) spans the window.
    expect(dayTicks(container).length).toBeGreaterThan(1);
  });

  it("shows the legacy current price when the product has no stored history", () => {
    const { container } = renderChart([], null, 249);

    expect(container.querySelector("svg")).not.toBeNull();
    expect(screen.getByText("now 249.00")).toBeInTheDocument();
    expect(screen.getByText(/^all-time low 249\.00 · /)).toBeInTheDocument();
    expect(screen.getByText(/at the all-time low/)).toBeInTheDocument();
    expect(
      screen.queryByText("No price changes in the selected period."),
    ).not.toBeInTheDocument();
  });

  it("renders the empty state when there are no readings or legacy current price", () => {
    render(
      <MemoryRouter>
        <PriceChart history={[]} currency={null} />
      </MemoryRouter>,
    );

    expect(
      screen.getByText("No price changes in the selected period."),
    ).toBeInTheDocument();
  });
});