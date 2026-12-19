"use client";

import { useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";
import styles from "./page.module.css";

type Reading = {
  id: number;
  soil: number;
  temperature: number;
  humidity: number;
  timestamp: string;
};

type MetricChartProps = {
  title: string;
  subtitle: string;
  values: number[];
  color: string;
  tint: string;
  icon: string;
  decimals: number;
};

function MetricChart({
  title,
  subtitle,
  values,
  color,
  tint,
  icon,
  decimals,
}: MetricChartProps) {
  const width = 560;
  const height = 220;
  const plot = { left: 58, right: 14, top: 16, bottom: 42 };
  const plotWidth = width - plot.left - plot.right;
  const plotHeight = height - plot.top - plot.bottom;

  if (values.length === 0) {
    return (
      <article className={styles.card}>
        <header className={styles.cardHeader}>
          <div className={styles.metricTitle}>
            <span className={styles.metricIcon} style={{ color, backgroundColor: tint }} aria-hidden="true">
              {icon}
            </span>
            <div>
              <h2>{title}</h2>
              <p>{subtitle}</p>
            </div>
          </div>
          <span className={styles.seriesTag}>0 readings</span>
        </header>
        <p style={{ padding: "2rem 0", color: "#6b7280" }}>Waiting for database readings...</p>
      </article>
    );
  }

  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const span = maximum - minimum || 1;
  const lowerBound = minimum - span * 0.15;
  const upperBound = maximum + span * 0.15;
  const formatValue = (value: number) => value.toFixed(decimals);
  const divisor = values.length > 1 ? values.length - 1 : 1;

  const points = values.map((value, index) => ({
    x: plot.left + (index / divisor) * plotWidth,
    y: plot.top + ((upperBound - value) / (upperBound - lowerBound)) * plotHeight,
    value,
  }));

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${plot.top + plotHeight} L ${points[0].x} ${plot.top + plotHeight} Z`;
  const gradientId = `gradient-${title.toLowerCase().replaceAll(" ", "-")}`;

  return (
    <article className={styles.card}>
      <header className={styles.cardHeader}>
        <div className={styles.metricTitle}>
          <span className={styles.metricIcon} style={{ color, backgroundColor: tint }} aria-hidden="true">
            {icon}
          </span>
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
        </div>
        <span className={styles.seriesTag}>{values.length} readings</span>
      </header>

      <svg
        className={styles.chart}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${title} readings: ${values.map(formatValue).join(", ")}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((step) => {
          const y = plot.top + (step / 3) * plotHeight;
          const value = upperBound - (step / 3) * (upperBound - lowerBound);
          return (
            <g key={step}>
              <line className={styles.chartGrid} x1={plot.left} x2={width - plot.right} y1={y} y2={y} />
              <text className={styles.axisLabel} dominantBaseline="middle" textAnchor="end" x={plot.left - 10} y={y}>
                {formatValue(value)}
              </text>
            </g>
          );
        })}
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path d={linePath} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
        {points.map((point, index) => (
          <g key={index}>
            <circle cx={point.x} cy={point.y} r="5" fill="white" stroke={color} strokeWidth="2.5">
              <title>{`Reading ${index + 1}: ${formatValue(point.value)}`}</title>
            </circle>
            <text className={styles.sampleLabel} textAnchor="middle" x={point.x} y={height - 13}>
              {String(index + 1).padStart(2, "0")}
            </text>
          </g>
        ))}
      </svg>

      <footer className={styles.chartFooter}>
        <span>Sample 01–{String(values.length).padStart(2, "0")}</span>
        <span>Latest <strong>{formatValue(values[values.length - 1])}</strong></span>
      </footer>
    </article>
  );
}

export default function DashboardClient({ userName }: { userName: string }) {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [pumpOn, setPumpOn] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadReadings() {
      try {
        const res = await fetch("/api/readings", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.readings)) {
          setReadings(data.readings);
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }

    loadReadings();
    const interval = setInterval(loadReadings, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <nav className={styles.topbar} aria-label="Main navigation">
          <span className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">✳</span>
            <span>Terra<span style={{ color: "#398452" }}>Sense</span></span>
          </span>
          <LogoutButton />
        </nav>

        <section className={styles.intro}>
          <div>
            <h1>Field dashboard</h1>
            <p className={styles.welcome}>
              Welcome back, <span style={{ color: "#398452", fontWeight: "bold", textTransform: "capitalize" }}>{userName}</span>. Here’s the latest from your IoT node.
            </p>
          </div>
        </section>

        <section className={styles.grid} aria-label="Sensor readings and pump controls">
          <MetricChart
            title="Soil Moisture"
            subtitle="Soil sensor reading"
            values={readings.map((r) => r.soil)}
            color="#398452"
            tint="#e8f4ea"
            icon="◉"
            decimals={2}
          />
          <MetricChart
            title="Temperature"
            subtitle="Ambient temperature · °C"
            values={readings.map((r) => r.temperature)}
            color="#d58a45"
            tint="#fbf0e5"
            icon="°"
            decimals={2}
          />
          <MetricChart
            title="Air Humidity"
            subtitle="Relative humidity · %"
            values={readings.map((r) => r.humidity)}
            color="#568bb6"
            tint="#e9f2f9"
            icon="≈"
            decimals={2}
          />
          <article className={`${styles.card} ${styles.pumpCard}`}>
            <header className={styles.cardHeader}>
              <div className={styles.pumpHeading}>
                <span className={styles.pumpIcon} aria-hidden="true">↗</span>
                <div>
                  <h2>Water Pump</h2>
                  <p>IoT node control</p>
                </div>
              </div>
              <span className={styles.seriesTag}>Pump Data</span>
            </header>
            <p className={`${styles.pumpState} ${pumpOn ? styles.isOff : styles.isOn}`} aria-live="polite">
              {pumpOn ? "Pump is running" : "Pump is stopped"}
            </p>
            <p className={styles.pumpDescription}>
              {pumpOn
                ? "The pump is currently active. Stop it whenever you need."
                : "The pump is currently inactive. Start it when your plants need water."}
            </p>
            <button
              className={`${styles.pumpButton} ${pumpOn ? styles.pumpButtonOn : styles.pumpButtonOff}`}
              onClick={() => setPumpOn((isRunning) => !isRunning)}
              type="button"
              aria-pressed={pumpOn}
            >
              {pumpOn ? "Stop the pump" : "Start the pump"}
            </button>
          </article>
        </section>
      </div>
    </main>
  );
}