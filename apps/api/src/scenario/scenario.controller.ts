import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { CreateScenarioDto } from "./dto/create-scenario.dto";
import { ScenarioService } from "./scenario.service";

@Controller("api/scenarios")
export class ScenarioController {
  constructor(private readonly scenario: ScenarioService) {}

  @Post()
  run(@Body() body: CreateScenarioDto) {
    return this.scenario.runScenario(body);
  }

  @Get("runs")
  runs(@Query("limit") limit?: string) {
    const n = limit ? Number(limit) : 50;
    return this.scenario.listRuns(Number.isFinite(n) ? n : 50);
  }
}
