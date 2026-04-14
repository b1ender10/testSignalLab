import { Module } from "@nestjs/common";
import { LoggerModule } from "nestjs-pino";
import { PrismaModule } from "./prisma/prisma.module";
import { MetricsModule } from "./metrics/metrics.module";
import { ScenarioModule } from "./scenario/scenario.module";

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL || "info",
        serializers: {
          req: (req: { method: string; url: string }) => ({
            method: req.method,
            url: req.url,
          }),
        },
      },
    }),
    PrismaModule,
    MetricsModule,
    ScenarioModule,
  ],
})
export class AppModule {}
