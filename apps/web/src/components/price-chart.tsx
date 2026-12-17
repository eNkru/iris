"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { useSearchParams } from "react-router";
import type { ProductHistory } from "../hooks/use-products";
import { useI18n } from "../lib/i18n";
import { formatPrice, SegmentedControl } from "./ui";

const RANGE_VALUES = ["7d", "30d", "all"] as const;
type RangeValue = (typeof RANGE_VALUES)[number];

function isRangeValue(value: string | null): value is RangeValue {
  return (RANGE_VALUES as readonly string[]).includes(value ?? "");
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

type DailyPoint = { checkedAt: Date; price: number };

/** A horizontal reference line drawn over the series (the alert trigger). */
interface ReferenceLine {
  value: number;
  label: string;
  /** Which end of the plot the label hugs (opposite ends keep labels apart). */
  side: "start" | "end";
  /** Label offset from its line in px; negative = above the line. */
  dy: number;
  color: string;
}

/**
 * Expand the compact change-point series into a continuous daily series.
 * The DB only stores a reading when the price changes (R9), so days with no
 * change are missing. This helper fills those gaps by carrying forward the
 * last known price, giving the chart a continuous daily X-axis.
 *
 * The range start is the earliest reading within the selected window (or the
 * cutoff date for 7d/30d). The end is today. If the first reading is after the
 * cutoff, the series starts from that reading's date (no synthetic prices
 * before the first known reading).
 */
function fillDailyGaps(
  readings: readonly Pick<DailyPoint, "checkedAt" | "price">[],
  cutoff: number | null,
): DailyPoint[] {
  if (readings.length === 0) return [];

  const today = startOfDay(new Date()).getTime();
  const firstReading = readings[0];
  if (!firstReading) return [];

  const firstTs = firstReading.checkedAt.getTime();
  const startTs =
    cutoff != null
      ? Math.max(startOfDay(new Date(firstTs)).getTime(), cutoff)
      : startOfDay(new Date(firstTs)).getTime();

  const result: DailyPoint[] = [];

  // Walk day-by-day from start to today (inclusive). For each day, find the
  // most recent reading on or before that day (forward-fill).
  let readingIdx = 0;
  let currentPrice = firstReading.price;

  for (let day = startTs; day <= today; ) {
    // Advance through all readings that fall on or before this day
    while (readingIdx < readings.length) {
      const reading = readings[readingIdx];
      if (!reading || reading.checkedAt.getTime() > endOfDay(new Date(day)).getTime()) {
        break;
      }
      currentPrice = reading.price;
      readingIdx++;
    }

    result.push({ checkedAt: new Date(day), price: currentPrice });

    // Re-derive midnight instead of adding 24h: on 25-hour DST-fallback days
    // a fixed +24h step would land mid-day and produce a duplicate calendar
    // day on the X-axis.
    day = startOfDay(new Date(day + MS_PER_DAY)).getTime();
  }

  return result;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

// SVG layout, sized for the `h-72` (288px) container and reusing the
// `--chart-*` palette already defined in index.css (light + dark).
const PADDING = { top: 8, right: 16, bottom: 28, left: 96 } as const;
const CHART_HEIGHT = 288;

/**
 * Round up on a 1/2/5×10ⁿ lattice so Y axis ticks land on "clean" values
 * (e.g. 100/105/110 instead of 99.4/103.7/108.0) — the auto-scaled Y-domain
 * the chart library used to provide for free.
 */
function niceTicks(min: number, max: number, count: number): number[] {
  if (min > max) return [];
  if (min === max) return [min];
  const rawStep = (max - min) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const niceStep =
    (normalized < 1.5 ? 1 : normalized < 3 ? 2 : normalized < 7 ? 5 : 10) *
    magnitude;
  const start = Math.ceil(min / niceStep) * niceStep;
  const ticks: number[] = [];
  for (let value = start; value <= max + niceStep * 1e-6; value += niceStep) {
    ticks.push(Number(value.toFixed(10)));
  }
  return ticks;
}

interface ChartGeometry {
  xAt: (index: number) => number;
  yAt: (price: number) => number;
  linePath: string;
  areaPath: string;
  yTicks: number[];
  xTickIndices: number[];
  n: number;
  innerW: number;
  innerH: number;
}

/**
 * Compute every SVG coordinate from the (already gap-filled, daily) data.
 * A stepped area uses `stepAfter` semantics: each point extends horizontally
 * to the next X first, then vertically to the next Y.
 *
 * `referencePrices` (the alert trigger) join the Y-domain so their dashed lines
 * are always inside the plot — they are the reason the reader can tell "is now
 * good?" without hovering, so silently clipping one away would be worse than a
 * slightly compressed series. The all-time low is deliberately *not* passed in:
 * it may predate the range, and forcing it into the domain flattens the visible
 * series against one edge.
 *
 * The domain then gets a floor of ~4% of the price level (so micro-moves are
 * not blown up into full-height swings) and asymmetric padding, heavier above
 * the maximum (so a series sitting at its high is not glued to the top border).
 */
function makeGeometry(
  data: DailyPoint[],
  width: number,
  referencePrices: readonly number[] = [],
): ChartGeometry {
  const n = data.length;
  const innerW = Math.max(0, width - PADDING.left - PADDING.right);
  const innerH = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const xAt = (index: number) =>
    PADDING.left + (n <= 1 ? innerW / 2 : (index / (n - 1)) * innerW);
  const bottomY = PADDING.top + innerH;

  const empty: ChartGeometry = {
    xAt,
    yAt: () => bottomY,
    linePath: "",
    areaPath: "",
    yTicks: [],
    xTickIndices: [],
    n,
    innerW,
    innerH,
  };

  const first = data[0];
  if (!first) return empty;

  const prices = data.map((point) => point.price);
  let min = Math.min(...prices, ...referencePrices);
  let max = Math.max(...prices, ...referencePrices);

  // Y-domain floor: at least ~4% of the price level. A flat series would
  // otherwise divide by zero, and a 0.4% wobble (99.6 → 100) would stretch
  // across the whole plot and read as a crash.
  let span = max - min;
  const floor = Math.abs((min + max) / 2) * 0.04;
  if (span < floor) {
    const grow = (floor - span) / 2;
    min -= grow;
    max += grow;
  } else if (span === 0) {
    min -= 0.5;
    max += 0.5;
  }

  // Asymmetric padding: extra headroom above the maximum so a price at a new
  // high (the common case — the series hugs the top) is not drawn against the
  // plot border, and the "now" marker label has room above it.
  span = max - min;
  min -= span * 0.06;
  max += span * 0.12;

  const yAt = (price: number) =>
    PADDING.top + (1 - (price - min) / (max - min)) * innerH;

  let linePath = `M ${xAt(0).toFixed(2)} ${yAt(first.price).toFixed(2)}`;
  for (let i = 1; i < n; i++) {
    const prev = data[i - 1];
    const curr = data[i];
    if (!prev || !curr) continue;
    linePath += ` L ${xAt(i).toFixed(2)} ${yAt(prev.price).toFixed(2)} L ${xAt(i).toFixed(2)} ${yAt(curr.price).toFixed(2)}`;
  }
  const areaPath = `${linePath} L ${xAt(n - 1).toFixed(2)} ${bottomY.toFixed(2)} L ${xAt(0).toFixed(2)} ${bottomY.toFixed(2)} Z`;

  const yTicks = niceTicks(min, max, 4);

  const xTickIndices: number[] = [];
  if (n <= 1) {
    xTickIndices.push(0);
  } else {
    const target = Math.min(5, n);
    const seen = new Set<number>();
    for (let k = 0; k < target; k++) {
      const index = Math.round((k * (n - 1)) / (target - 1));
      if (!seen.has(index)) {
        seen.add(index);
        xTickIndices.push(index);
      }
    }
  }

  return { xAt, yAt, linePath, areaPath, yTicks, xTickIndices, n, innerW, innerH };
}

/**
 * Measure the chart container's width so the SVG fills it responsively.
 * Falls back graciously when
 * `ResizeObserver` is absent (e.g. old browsers / test environments without a
 * mock).
 */
function useContainerWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    setWidth(element.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

/**
 * Daily price trend chart (R13) with a URL-backed time-range selector
 * (React Router `useSearchParams`: 7d/30d/all). Readings are the compact
 * change-point series; the chart fills daily gaps (carrying forward the last
 * known price) and renders a dependency-free stepped area chart so flat
 * periods and change points are visually clear. `currency` (when known) is
 * shown in the tooltip and Y-axis ticks (R11/R9).
 *
 * When the product tracks mostly one flat price, the line alone answers
 * "did it change?" but not "should I buy now?". The answers are layered: a
 * dashed line at the price where the next alert fires (`alertPrice`), a ring
 * marking the day the price hit its all-time low, and a summary line under the
 * chart (`now · all-time low · n% above the low`). The low is a point rather
 * than a line across the plot so that a low from outside the selected range
 * cannot stretch the Y-axis.
 */
export function PriceChart({
  history,
  currency,
  alertPrice = null,
  fallbackPrice = null,
  fallbackCheckedAt = null,
}: {
  history: ProductHistory;
  currency: string | null;
  /** Current price for legacy rows created before history capture was enabled. */
  fallbackPrice?: number | null;
  /**
   * When the fallback price was known, i.e. the product's `createdAt`: under
   * insert-on-change (R9) "no readings" means "the price has not changed since
   * tracking started", so the flat line legitimately spans creation → today.
   */
  fallbackCheckedAt?: Date | null;
  /**
   * Price at which the next price-drop alert would fire (derived from the
   * product's alert rules by `fallAlertPrice`); null = no fall threshold is
   * configured, so no alert reference line is drawn.
   */
  alertPrice?: number | null;
}) {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawRange = searchParams.get("range");
  const range: RangeValue = isRangeValue(rawRange) ? rawRange : "30d";

  // Write the selection to the URL; omit the param at the default so a plain
  // product URL stays clean (invalid/absent `range` falls back to 30d).
  const setRange = (value: RangeValue): void => {
    setSearchParams(value === "30d" ? {} : { range: value }, { replace: true });
  };

  const rangeOptions = [
    { value: "7d", label: t("chart.7d") },
    { value: "30d", label: t("chart.30d") },
    { value: "all", label: t("chart.all") },
  ] as const;

  // Older products may have currentPrice but no price_readings rows (created
  // before the change-point history table/capture was enabled). Show the
  // current known price as a single-point flat series instead of an empty chart.
  const readings = useMemo<
    readonly Pick<DailyPoint, "checkedAt" | "price">[]
  >(
    () =>
      history.length === 0 && fallbackPrice !== null
        ? [{ checkedAt: fallbackCheckedAt ?? new Date(), price: fallbackPrice }]
        : history,
    [history, fallbackPrice, fallbackCheckedAt],
  );

  const data = useMemo(() => {
    if (range === "all") {
      return fillDailyGaps(readings, null);
    }
    // The chart window is anchored to the current time by design; reading the
    // clock while building the memonised series keeps the "last 7/30 days"
    // range honest without re-rendering just to refresh the cutoff.
    // eslint-disable-next-line react-hooks/purity
    const cutoff = Date.now() - (range === "7d" ? 7 : 30) * MS_PER_DAY;

    // History stores change points only (R9), not every poll. Keep the last
    // reading before the window as a seed so a stable price still spans the
    // selected range. Without it, products with no changes in the last 7/30d
    // produce an empty chart even though their known price is valid.
    let prior: (typeof readings)[number] | undefined;
    for (const reading of readings) {
      if (reading.checkedAt.getTime() >= cutoff) break;
      prior = reading;
    }
    const inRange = readings.filter(
      (reading) => reading.checkedAt.getTime() >= cutoff,
    );
    const windowHistory = prior ? [prior, ...inRange] : inRange;
    return fillDailyGaps(windowHistory, cutoff);
  }, [readings, range]);

  const [containerRef, width] = useContainerWidth<HTMLDivElement>();
  const [hovered, setHovered] = useState<number | null>(null);
  const gradientId = useId().replace(/:/g, "");

  // All-time low over the whole returned history (not just the selected
  // range) — the "low-water mark" the current price is judged against.
  const lowestPrice = useMemo(
    () => (readings.length === 0 ? null : Math.min(...readings.map((r) => r.price))),
    [readings],
  );

  // When the price first *reached* its low: the date reported in the summary
  // line and on the off-chart tag.
  const lowestAt = useMemo(() => {
    if (lowestPrice === null) return null;
    return readings.find((r) => r.price <= lowestPrice + 1e-9)?.checkedAt ?? null;
  }, [readings, lowestPrice]);

  // Where the visible series touches the low. `-1` = the low happened outside
  // the selected range, so there is no point on the line to mark: the chart
  // axes stay scaled to what is actually plotted and the low becomes a tag.
  // Prefer the day the price *dropped to* the low over a seeded flat day.
  const lowIndex = useMemo(() => {
    if (lowestPrice === null) return -1;
    return data.findIndex((point, index) => {
      const previous = data[index - 1];
      return (
        point.price <= lowestPrice + 1e-9 &&
        (previous === undefined || previous.price > lowestPrice + 1e-9)
      );
    });
  }, [data, lowestPrice]);

  // Only the alert threshold stays a horizontal reference line: it is a price
  // the user configured, usually ahead of the series. The all-time low is a
  // historical point, so it is marked where it happened instead of being
  // allowed to stretch the Y-domain over prices that are not on screen.
  const references = useMemo(() => {
    const list: ReferenceLine[] = [];
    if (alertPrice !== null) {
      list.push({
        value: alertPrice,
        label: t("chart.alertAt", { price: formatPrice(alertPrice, currency) }),
        side: "end",
        dy: -6,
        color: "var(--accent-hover)",
      });
    }
    return list;
  }, [alertPrice, currency, t]);

  const geometry = useMemo(
    () =>
      makeGeometry(
        data,
        width,
        references.map((reference) => reference.value),
      ),
    [data, width, references],
  );

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-sm text-[var(--text-muted)]">
        <span>{t("chart.empty")}</span>
        <span className="text-xs">{t("chart.emptyHint")}</span>
      </div>
    );
  }

  const hoveredPoint = hovered === null ? null : (data[hovered] ?? null);
  const latestPoint = data[data.length - 1] ?? null;

  const bottomY = PADDING.top + geometry.innerH;
  const plotRight = PADDING.left + geometry.innerW;

  // Calendar day, same format as the X-axis ticks. Short forms keep the in-plot
  // labels narrow ("Nov 5" rather than "Nov 5, 2025").
  const dateLabel = (date: Date | null | undefined): string =>
    date ? date.toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";

  const lowPoint = lowIndex >= 0 ? data[lowIndex] : undefined;

  // Which reading *established* the price level at the marker. The gap-filled
  // series carries a price forward, so the day a level appears in the window can
  // be later than the day the low was recorded (a flat product shows its low at
  // the window start); the label should name the real date, same as the summary.
  const lowDate = (() => {
    if (!lowPoint) return null;
    const dayEnd = endOfDay(lowPoint.checkedAt).getTime();
    let established: Date | null = null;
    for (const reading of readings) {
      if (reading.checkedAt.getTime() > dayEnd) break;
      established = reading.checkedAt;
    }
    return established ?? lowPoint.checkedAt;
  })();

  const lowX = lowPoint ? geometry.xAt(lowIndex) : 0;
  const lowY = lowPoint ? geometry.yAt(lowPoint.price) : 0;
  const nowY = latestPoint ? geometry.yAt(latestPoint.price) : 0;

  // When the current price *is* the all-time low, a separate "now" marker and
  // label would land on the low marker and both labels would fight for the
  // right-hand corner. The low marker then carries the latest point too.
  const lowNearNow = lowPoint !== undefined && Math.abs(lowY - nowY) < 16 && lowX > plotRight - 200;

  // Keep the low label inside the plot: right-aligned near the right edge so it
  // grows leftwards away from the "now" label, left-aligned near the start.
  const lowAnchor: "start" | "middle" | "end" =
    lowX > plotRight - 190 ? "end" : lowX < PADDING.left + 90 ? "start" : "middle";
  const lowLabelX = lowAnchor === "end" ? lowX - 8 : lowAnchor === "start" ? lowX + 8 : lowX;
  const lowLabelY = Math.max(lowY - 10, PADDING.top + 10);

  // The numbers the reference lines exist to answer, plain text under the
  // chart: they stay readable in every range, including ranges whose window
  // does not contain the low at all.
  const aboveLowPercent =
    lowestPrice !== null && lowestPrice > 0 && latestPoint
      ? ((latestPoint.price - lowestPrice) / lowestPrice) * 100
      : null;
  const summaryParts: string[] = [];
  if (latestPoint) {
    summaryParts.push(
      t("chart.now", { price: formatPrice(latestPoint.price, currency) }),
    );
  }
  if (lowestPrice !== null) {
    summaryParts.push(
      t("chart.lowTag", {
        price: formatPrice(lowestPrice, currency),
        date: dateLabel(lowestAt),
      }),
    );
  }
  if (aboveLowPercent !== null) {
    // One decimal below 10% keeps a 0.4% gap from rounding to "at the low".
    const percent =
      aboveLowPercent >= 10
        ? String(Math.round(aboveLowPercent))
        : String(Number(aboveLowPercent.toFixed(1)));
    summaryParts.push(
      aboveLowPercent > 0.05
        ? t("chart.aboveLow", { percent: `${percent}%` })
        : t("chart.atLow"),
    );
  }

  // The reference lines carry the "is now good?" answer, so they also have to
  // reach screen readers — the SVG is a single `role="img"`, whose children
  // are not announced on their own.
  const ariaLabel = [
    t("chart.ariaLabel"),
    ...references.map((r) => r.label),
    ...summaryParts,
  ].join(". ");

  const handleMouseMove = (event: ReactMouseEvent<SVGSVGElement>): void => {
    if (geometry.innerW <= 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const ratio = (x - PADDING.left) / geometry.innerW;
    const index = Math.round(ratio * (geometry.n - 1));
    setHovered(Math.max(0, Math.min(geometry.n - 1, index)));
  };

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-sm font-semibold text-[var(--text)]">
          {t("chart.range")}
        </span>
        <SegmentedControl
          options={rangeOptions}
          value={range}
          onChange={setRange}
          label={t("chart.rangeAria")}
        />
      </div>

      <div
        ref={containerRef}
        className="relative h-72 w-full"
        role="img"
        aria-label={ariaLabel}
      >
        <svg
          width="100%"
          height={CHART_HEIGHT}
          fontFamily="var(--font-sans)"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHovered(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-area)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--chart-area)" stopOpacity={0.05} />
            </linearGradient>
          </defs>

          {/* Horizontal grid lines. */}
          {geometry.yTicks.map((tick) => (
            <line
              key={`grid-${tick}`}
              x1={PADDING.left}
              x2={PADDING.left + geometry.innerW}
              y1={geometry.yAt(tick)}
              y2={geometry.yAt(tick)}
              stroke="var(--chart-grid)"
              strokeDasharray="3 3"
            />
          ))}

          {geometry.areaPath ? (
            <path d={geometry.areaPath} fill={`url(#${gradientId})`} />
          ) : null}
          {geometry.linePath ? (
            <path
              d={geometry.linePath}
              fill="none"
              stroke="var(--chart-line)"
              strokeWidth={2}
            />
          ) : null}

          {/* Reference lines: all-time low (label below the line, left) and the
              next alert trigger (label above, right) — opposite corners so the
              two labels never collide when both prices are close. */}
          {references.map((reference) => {
            const y = geometry.yAt(reference.value);
            const bottom = PADDING.top + geometry.innerH;
            // Put the label on the roomier side of its line. A line near the
            // bottom edge would otherwise clamp its label onto the line itself,
            // leaving a dashed stroke through the middle of the text.
            const edge = geometry.innerH * 0.12;
            const dy =
              bottom - y < edge
                ? -6
                : y - PADDING.top < edge
                  ? 13
                  : reference.dy;
            const labelY = Math.min(Math.max(y + dy, PADDING.top + 10), bottom - 4);
            return (
              <g key={`ref-${reference.label}`}>
                <line
                  x1={PADDING.left}
                  x2={PADDING.left + geometry.innerW}
                  y1={y}
                  y2={y}
                  stroke={reference.color}
                  strokeWidth={1.25}
                  strokeDasharray="5 4"
                />
                <text
                  x={reference.side === "start" ? PADDING.left + 4 : PADDING.left + geometry.innerW}
                  y={labelY}
                  textAnchor={reference.side}
                  fill={reference.color}
                  fontSize={12}
                  // Halo so the label stays legible over the area fill and does
                  // not visually merge with a grid line passing behind it.
                  stroke="var(--surface)"
                  strokeWidth={3}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {reference.label}
                </text>
              </g>
            );
          })}

          {/* All-time low: a historical *point*, not a threshold — mark the day
              the price reached it instead of stretching the Y-axis down to a
              level the selected range may not even contain. */}
          {lowPoint ? (
            <g>
              <circle
                cx={lowX}
                cy={lowY}
                r={4.5}
                fill="var(--surface)"
                stroke="var(--text-muted)"
                strokeWidth={2.5}
              />
              <text
                x={lowLabelX}
                y={lowLabelY}
                textAnchor={lowAnchor}
                fill="var(--text-muted)"
                fontSize={12}
                stroke="var(--surface)"
                strokeWidth={3}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {t("chart.lowTag", {
                  price: formatPrice(lowPoint.price, currency),
                  date: dateLabel(lowDate),
                })}
              </text>
            </g>
          ) : lowestPrice !== null ? (
            // The low happened before the selected range: tag it against the
            // bottom edge (the axis no longer covers that price at all).
            <g>
              <path
                d={`M ${PADDING.left + 6} ${bottomY - 16} l 4 6 l 4 -6 z`}
                fill="var(--text-muted)"
              />
              <text
                x={PADDING.left + 20}
                y={bottomY - 10}
                fill="var(--text-muted)"
                fontSize={12}
                stroke="var(--surface)"
                strokeWidth={3}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {t("chart.lowTag", {
                  price: formatPrice(lowestPrice, currency),
                  date: dateLabel(lowestAt),
                })}
              </text>
            </g>
          ) : null}

          {/* "Now" marker on the latest point, so the right-hand end of the
              series is readable without hovering. */}
          {latestPoint && !lowNearNow ? (
            <g>
              <circle
                cx={geometry.xAt(geometry.n - 1)}
                cy={nowY}
                r={4.5}
                fill="var(--surface)"
                stroke="var(--chart-dot)"
                strokeWidth={2.5}
              />
              <text
                x={plotRight - 8}
                y={Math.max(nowY - 10, PADDING.top + 10)}
                textAnchor="end"
                fill="var(--chart-dot)"
                fontSize={12}
                fontWeight={600}
                stroke="var(--surface)"
                strokeWidth={3}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {t("chart.now", { price: formatPrice(latestPoint.price, currency) })}
              </text>
            </g>
          ) : null}

          {/* Y-axis tick labels, right-aligned in the left padding. */}
          {geometry.yTicks.map((tick) => (
            <text
              key={`y-${tick}`}
              x={PADDING.left - 8}
              y={geometry.yAt(tick) + 4}
              textAnchor="end"
              fill="var(--chart-axis)"
              fontSize={12}
            >
              {formatPrice(tick, currency)}
            </text>
          ))}

          {/* X-axis date labels. */}
          {geometry.xTickIndices.map((index) => {
            const point = data[index];
            if (!point) return null;
            return (
              <text
                key={`x-${index}`}
                x={geometry.xAt(index)}
                y={PADDING.top + geometry.innerH + 18}
                textAnchor="middle"
                fill="var(--chart-axis)"
                fontSize={12}
              >
                {point.checkedAt.toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </text>
            );
          })}

          {hovered !== null && hoveredPoint ? (
            <circle
              cx={geometry.xAt(hovered)}
              cy={geometry.yAt(hoveredPoint.price)}
              r={5}
              fill="var(--chart-dot)"
            />
          ) : null}
        </svg>

        {hovered !== null && hoveredPoint ? (
          <div
            data-testid="chart-tooltip"
            className="pointer-events-none absolute z-10 rounded-lg border px-2.5 py-1.5 text-xs tabular-nums"
            style={{
              left: geometry.xAt(hovered),
              top: geometry.yAt(hoveredPoint.price),
              transform: "translate(-50%, calc(-100% - 10px))",
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-strong)",
              color: "var(--text)",
            }}
          >
            <div style={{ color: "var(--text-muted)" }}>
              {hoveredPoint.checkedAt.toLocaleString()}
            </div>
            <div>
              {formatPrice(hoveredPoint.price, currency)}{" "}
              {currency ? t("chart.priceWithCurrency", { currency }) : t("chart.price")}
            </div>
          </div>
        ) : null}
      </div>

      {/* The low/now answer as text, independent of the selected range: the
          in-plot marker disappears when the low is older than the window, this
          line does not. */}
      {summaryParts.length > 0 ? (
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {summaryParts.join(" · ")}
        </p>
      ) : null}
    </div>
  );
}
