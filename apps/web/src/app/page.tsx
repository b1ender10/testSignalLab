"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiBase } from "@/lib/utils";

const formSchema = z.object({
  scenario: z.enum(["system_error", "metric_spike", "success_log"]),
});

type FormValues = z.infer<typeof formSchema>;

type ScenarioRun = {
  id: string;
  scenario: string;
  status: string;
  message: string | null;
  createdAt: string;
};

async function fetchRuns(): Promise<ScenarioRun[]> {
  const res = await fetch(`${apiBase()}/api/scenarios/runs`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load runs");
  return res.json();
}

async function postScenario(body: FormValues): Promise<ScenarioRun> {
  const res = await fetch(`${apiBase()}/api/scenarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || "Request failed");
  }
  return res.json();
}

export default function Home() {
  const qc = useQueryClient();
  const runs = useQuery({ queryKey: ["runs"], queryFn: fetchRuns, refetchInterval: 5000 });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { scenario: "system_error" },
  });

  const run = useMutation({
    mutationFn: postScenario,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["runs"] }),
  });

  const grafana = process.env.NEXT_PUBLIC_GRAFANA_URL || "http://localhost:3000/grafana";
  const prometheus = process.env.NEXT_PUBLIC_PROMETHEUS_URL || "http://localhost:9090";
  const loki = process.env.NEXT_PUBLIC_LOKI_URL || "http://localhost:3100";
  const sentry = process.env.NEXT_PUBLIC_SENTRY_URL;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 p-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Signal Lab</h1>
        <p className="mt-2 text-muted-foreground">
          Run scenarios to emit metrics, logs, and (optional) Sentry events.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Run scenario</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-col gap-4"
              onSubmit={form.handleSubmit((v) => run.mutate(v))}
            >
              <div className="space-y-2">
                <Label>Scenario</Label>
                <Select
                  value={form.watch("scenario")}
                  onValueChange={(v) =>
                    form.setValue("scenario", v as FormValues["scenario"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pick scenario" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="system_error">system_error</SelectItem>
                    <SelectItem value="metric_spike">metric_spike</SelectItem>
                    <SelectItem value="success_log">success_log</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" disabled={run.isPending}>
                {run.isPending ? "Running…" : "Run"}
              </Button>
              {run.isError && (
                <p className="text-sm text-red-600">
                  {(run.error as Error).message}
                </p>
              )}
              {run.isSuccess && (
                <p className="text-sm text-muted-foreground">
                  Last run: {run.data.id} — {run.data.status}
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Observability links</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <Link className="text-primary underline" href={grafana} target="_blank">
              Grafana (via app proxy)
            </Link>
            <a className="text-primary underline" href={prometheus} target="_blank">
              Prometheus
            </a>
            <a className="text-primary underline" href={loki} target="_blank">
              Loki API
            </a>
            <a
              className="text-primary underline"
              href={`${apiBase()}/metrics`}
              target="_blank"
            >
              Raw Prometheus metrics
            </a>
            {sentry ? (
              <a className="text-primary underline" href={sentry} target="_blank">
                Sentry project
              </a>
            ) : (
              <p className="text-muted-foreground">
                Set NEXT_PUBLIC_SENTRY_URL to link your Sentry project.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Run history</CardTitle>
        </CardHeader>
        <CardContent>
          {runs.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {runs.isError && (
            <p className="text-sm text-red-600">{(runs.error as Error).message}</p>
          )}
          {runs.data && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Scenario</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Message</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.data.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">
                      {new Date(r.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>{r.scenario}</TableCell>
                    <TableCell>{r.status}</TableCell>
                    <TableCell className="max-w-md truncate text-xs">
                      {r.message ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
