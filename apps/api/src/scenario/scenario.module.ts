import { Module } from "@nestjs/common";
import { MetricsModule } from "../metrics/metrics.module";
import { ScenarioController } from "./scenario.controller";
import { ScenarioService } from "./scenario.service";

@Module({
  imports: [MetricsModule],
  controllers: [ScenarioController],
  providers: [ScenarioService],
})
export class ScenarioModule {}
