import { type IInstrumentation, type ILogger, Option, Result } from "@packages/ddd-kit";
import type { Logger } from "../shared/logger";
import type { SweepRunStoreError } from "../shared/ports/sweep-run.port";
import { type AiUsageWorkerDeps, aiUsageWatchPass } from "./ai-usage-worker";
import { type AlertWorkerDeps, alertsPass } from "./alert-worker";
import type { DeliveryDrain } from "./delivery";
import { failed, type Job, type JobCounts, type JobOutcome } from "./job";
import { type RgpdWorkerDeps, type RgpdWorkerSettings, sweepJobs } from "./rgpd-worker";
import { type SyncWorkerDeps, syncPass } from "./sync-worker";

export interface JobReport {
  job: string;
  ok: boolean;
  counts: JobCounts;
  durationMs: number;
  code?: string;
}

export interface ClockReport {
  ok: boolean;
  durationMs: number;
  jobs: JobReport[];
}

export interface RunJobsOptions {
  budgetMs: number;
  instrumentation: IInstrumentation;
  logger: ILogger;
  clock?: () => number;
  deadline?: (ms: number) => AbortSignal;
}

export interface Phase {
  jobs: readonly Job[];
  budgetMs: number;
}

export const CLOCK_TICK_LABEL = "clock:tick";
export const CLOCK_STALE_AFTER_MS = 45 * 60_000;

export interface ClockHeartbeat {
  lastTickAt: Option<Date>;
  stale: boolean;
}

export const PRODUCERS_SHARE = 0.5;
export const OUTBOX_SHARE = 0.3;
export const EMAILS_SHARE = 0.2;

async function runJob(job: Job, signal: AbortSignal, options: RunJobsOptions): Promise<JobReport> {
  const clock = options.clock ?? Date.now;
  const startedAt = clock();
  const outcome = await job
    .run(signal)
    .catch((err: unknown): JobOutcome => failed("JOB_CRASHED", {}, err));
  const durationMs = clock() - startedAt;
  if (outcome.ok) return { job: job.name, ok: true, counts: outcome.counts, durationMs };

  options.logger.warn(
    { job: job.name, code: outcome.code, err: outcome.cause },
    "clock job failed",
  );
  options.instrumentation.capture(outcome.cause ?? new Error(`${job.name} failed`), {
    metadata: { job: job.name, code: outcome.code, counts: outcome.counts },
  });
  return { job: job.name, ok: false, counts: outcome.counts, durationMs, code: outcome.code };
}

export async function runPhases(
  phases: readonly Phase[],
  options: RunJobsOptions,
): Promise<ClockReport> {
  const clock = options.clock ?? Date.now;
  const deadline = options.deadline ?? AbortSignal.timeout;
  const startedAt = clock();
  const reports: JobReport[] = [];

  for (const phase of phases) {
    const signal = deadline(Math.floor(phase.budgetMs));
    reports.push(...(await Promise.all(phase.jobs.map((job) => runJob(job, signal, options)))));
  }

  return {
    ok: reports.every((report) => report.ok),
    durationMs: clock() - startedAt,
    jobs: reports,
  };
}

export function runJobs(jobs: readonly Job[], options: RunJobsOptions): Promise<ClockReport> {
  return runPhases([{ jobs, budgetMs: options.budgetMs }], options);
}

export type ClockDeps = Pick<
  SyncWorkerDeps,
  "SyncDueChildrenService" | "ChildConnectionService" | "IInstrumentation"
> &
  Pick<AlertWorkerDeps, "AlertDispatchService" | "WeeklyDigestService" | "AccessLossAlertService"> &
  Pick<AiUsageWorkerDeps, "AiUsageWatchService"> &
  RgpdWorkerDeps & { DeliveryDrain: Pick<DeliveryDrain, "outbox" | "emails"> };

export interface ClockSettings {
  tickBudgetMs: number;
  sweep: RgpdWorkerSettings;
}

export class ClockService {
  constructor(
    private readonly deps: ClockDeps,
    private readonly settings: ClockSettings,
    private readonly logger: Logger,
  ) {}

  async tick(): Promise<ClockReport> {
    const startedAt = new Date();
    const report = await this.runTick();
    if (report.ok) await this.recordTick(startedAt, report);

    return report;
  }

  async heartbeat(now = Date.now()): Promise<Result<ClockHeartbeat, SweepRunStoreError>> {
    const runs = await this.deps.ISweepRunStore.list();
    if (runs.isFailure) return Result.fail(runs.getError());

    const lastTickAt = Option.fromNullable(
      runs.getValue().find((run) => run.label === CLOCK_TICK_LABEL)?.finishedAt,
    );
    const stale = lastTickAt.map((at) => now - at.getTime() > CLOCK_STALE_AFTER_MS).unwrapOr(false);

    return Result.ok({ lastTickAt, stale });
  }

  private runTick(): Promise<ClockReport> {
    const { deps, logger } = this;
    const budgetMs = this.settings.tickBudgetMs;

    return runPhases(
      [
        {
          jobs: [
            { name: "sync", run: (signal) => syncPass(deps, signal, logger) },
            { name: "alerts", run: (signal) => alertsPass(deps, signal, logger) },
            { name: "ai-usage", run: () => aiUsageWatchPass(deps, logger) },
          ],
          budgetMs: budgetMs * PRODUCERS_SHARE,
        },
        {
          jobs: [{ name: "outbox", run: (signal) => deps.DeliveryDrain.outbox(signal) }],
          budgetMs: budgetMs * OUTBOX_SHARE,
        },
        {
          jobs: [{ name: "emails", run: (signal) => deps.DeliveryDrain.emails(signal) }],
          budgetMs: budgetMs * EMAILS_SHARE,
        },
      ],
      { budgetMs, instrumentation: deps.IInstrumentation, logger },
    );
  }

  private async recordTick(startedAt: Date, report: ClockReport): Promise<void> {
    const recorded = await this.deps.ISweepRunStore.record({
      label: CLOCK_TICK_LABEL,
      startedAt,
      finishedAt: new Date(),
      outcome: "ok",
      durationMs: report.durationMs,
      count: report.jobs.length,
    });
    if (recorded.isFailure)
      this.logger.warn({ err: recorded.getError().cause }, "clock tick heartbeat not recorded");
  }

  sweep(): Promise<ClockReport> {
    return runJobs(sweepJobs(this.deps, this.settings.sweep, this.logger), {
      budgetMs: this.settings.sweep.sweepDeadlineMs,
      instrumentation: this.deps.IInstrumentation,
      logger: this.logger,
    });
  }
}
