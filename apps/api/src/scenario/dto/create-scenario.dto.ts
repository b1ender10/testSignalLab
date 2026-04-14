import { IsIn, IsObject, IsOptional } from "class-validator";

export const SCENARIOS = ["system_error", "metric_spike", "success_log"] as const;
export type ScenarioName = (typeof SCENARIOS)[number];

export class CreateScenarioDto {
  @IsIn(SCENARIOS)
  scenario!: ScenarioName;

  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;
}
