import { Injectable } from "@nestjs/common";
import * as client from "prom-client";

@Injectable()
export class MetricsService {
  readonly register: client.Registry;
  readonly scenariosTotal: client.Counter<string>;
  readonly scenarioDuration: client.Histogram<string>;

  constructor() {
    this.register = new client.Registry();
    client.collectDefaultMetrics({ register: this.register });
    this.scenariosTotal = new client.Counter({
      name: "signal_lab_scenarios_total",
      help: "Total scenario runs",
      labelNames: ["scenario", "status"],
      registers: [this.register],
    });
    this.scenarioDuration = new client.Histogram({
      name: "signal_lab_scenario_duration_seconds",
      help: "Scenario execution duration",
      labelNames: ["scenario"],
      buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
      registers: [this.register],
    });
  }

  recordScenario(scenario: string, status: "success" | "error", seconds: number) {
    this.scenariosTotal.inc({ scenario, status });
    this.scenarioDuration.observe({ scenario }, seconds);
  }
}
