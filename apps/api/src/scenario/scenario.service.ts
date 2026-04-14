import { Injectable, Logger } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import * as Sentry from "@sentry/node";
import { PrismaService } from "../prisma/prisma.service";
import { MetricsService } from "../metrics/metrics.service";
import type { CreateScenarioDto } from "./dto/create-scenario.dto";

@Injectable()
export class ScenarioService {
  private readonly logger = new Logger(ScenarioService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly metrics: MetricsService,
  ) {}

  private logJson(payload: Record<string, unknown>) {
    this.logger.log(JSON.stringify(payload));
  }

  async listRuns(limit = 50) {
    return this.prisma.scenarioRun.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  async runScenario(dto: CreateScenarioDto) {
    const start = process.hrtime.bigint();
    const run = await this.prisma.scenarioRun.create({
      data: {
        scenario: dto.scenario,
        status: "pending",
        metadata: (dto.payload ?? {}) as Prisma.InputJsonValue,
      },
    });

    this.logJson({
      msg: "scenario_started",
      runId: run.id,
      scenario: dto.scenario,
      service: "signal-lab-api",
    });

    try {
      await this.executeScenario(dto, run.id);
      const updated = await this.prisma.scenarioRun.update({
        where: { id: run.id },
        data: { status: "success", message: "ok" },
      });
      const seconds = Number(process.hrtime.bigint() - start) / 1e9;
      this.metrics.recordScenario(dto.scenario, "success", seconds);
      this.logJson({
        msg: "scenario_finished",
        runId: run.id,
        scenario: dto.scenario,
        status: "success",
        service: "signal-lab-api",
      });
      return updated;
    } catch (e: unknown) {
      const err = e instanceof Error ? e : new Error(String(e));
      const seconds = Number(process.hrtime.bigint() - start) / 1e9;
      this.metrics.recordScenario(dto.scenario, "error", seconds);
      Sentry.captureException(err);
      const updated = await this.prisma.scenarioRun.update({
        where: { id: run.id },
        data: { status: "error", message: err.message },
      });
      this.logger.error(
        JSON.stringify({
          msg: "scenario_failed",
          runId: run.id,
          scenario: dto.scenario,
          status: "error",
          error: err.message,
          service: "signal-lab-api",
        }),
      );
      return updated;
    }
  }

  private async executeScenario(
    dto: CreateScenarioDto,
    runId: string,
  ): Promise<void> {
    switch (dto.scenario) {
      case "system_error":
        throw new Error(
          `Intentional system_error for observability demo (runId=${runId})`,
        );
      case "metric_spike":
        for (let i = 0; i < 5; i++) {
          this.metrics.recordScenario("metric_spike", "success", 0.0001);
        }
        return;
      case "success_log":
        this.logJson({
          msg: "success_log_only",
          runId,
          scenario: "success_log",
          service: "signal-lab-api",
        });
        return;
      default:
        throw new Error("unknown scenario");
    }
  }
}
