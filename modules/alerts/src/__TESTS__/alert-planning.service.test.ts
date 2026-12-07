import { beforeEach, describe, expect, it } from "bun:test";
import { type AppError, Option, Result } from "@packages/ddd-kit";
import { PARIS_TIME_ZONE, zonedWallTimeToUtc } from "@packages/ddd-kit/zoned-time";
import { EventTypes } from "@packages/events";
import type { IOutboxRepository } from "@packages/outbox/outbox.port";
import { enqueuedEvents } from "@packages/outbox/testing/enqueued-events";
import { mockPort, type PortMock } from "@packages/test/bun";
import { mockInstrumentation } from "@packages/test/bun/instrumentation";
import { mockUnitOfWork } from "@packages/test/bun/unit-of-work";
import { onParentTimeZoneChanged } from "../application/event-handlers/on-parent-time-zone-changed";
import type { AlertsError, IAlertRepository } from "../application/ports/alert-repository.port";
import type { EventDeadline, IEventDeadlines } from "../application/ports/event-deadlines.port";
import type { IParentTimeZone } from "../application/ports/parent-time-zone.port";
import type { IReminderSettingsRepository } from "../application/ports/reminder-settings.port";
import { AlertPlanningService } from "../application/services/alert-planning.service";
import type { Alert } from "../domain/alert.aggregate";
import { QuietHours, type QuietHoursValue } from "../domain/value-objects/quiet-hours.vo";
import type { ReminderValue } from "../domain/value-objects/reminder.vo";
import { ReminderList } from "../domain/value-objects/reminder-list.vo";
import { ALERT_EVENT, ALERT_ID, existingAlert, PARENT, paris } from "../testing/alert.fixture";

const NOW = new Date("2026-11-10T09:00:00.000Z");

let alerts: PortMock<IAlertRepository>;
let settings: PortMock<IReminderSettingsRepository>;
let deadlines: PortMock<IEventDeadlines>;
let timeZones: PortMock<IParentTimeZone>;
let outbox: PortMock<IOutboxRepository>;
let service: AlertPlanningService;

function deadlineOn(
  deadlineDate: string,
  deadlineTime?: string,
  done = false,
  needsReview = false,
): EventDeadline {
  return {
    deadlineAt: paris(deadlineDate, deadlineTime ?? "23:59"),
    deadlineDate,
    deadlineTime,
    done,
    needsReview,
  };
}

function givenEvent(deadline: EventDeadline): void {
  deadlines.forUser.mockResolvedValue(
    Result.ok<Option<EventDeadline>, AppError>(Option.some(deadline)),
  );
}

function givenAlerts(...existing: Alert[]): void {
  alerts.lockOwned.mockResolvedValue(Result.ok<Alert[], AlertsError>(existing));
  alerts.lockByEvent.mockResolvedValue(Result.ok<Alert[], AlertsError>(existing));
}

function list(...values: ReminderValue[]): ReminderList {
  return ReminderList.from(values).getValue();
}

function givenDefaults(...values: ReminderValue[]): void {
  settings.defaultsFor.mockResolvedValue(Result.ok(Option.some(list(...values))));
}

function givenEventReminders(...values: ReminderValue[]): void {
  settings.eventPlanFor.mockResolvedValue(Result.ok(Option.some(list(...values))));
}

function savedAlerts(): Alert[] {
  return alerts.saveMany.mock.calls.flatMap(([saved]) => saved);
}

function saved(): Alert | undefined {
  return savedAlerts().at(-1);
}

function dueTimes(): string[] {
  return savedAlerts().map((alert) => alert.get("time").value.at.toISOString());
}

function givenQuietHours(value: QuietHoursValue): void {
  settings.quietHoursFor.mockResolvedValue(
    Result.ok(Option.some(QuietHours.from(value).getValue())),
  );
}

const QUIET_HOURS_OFF: QuietHoursValue = { enabled: false, start: "21:00", end: "07:00" };

const planned = { eventId: ALERT_EVENT, userId: PARENT, actorUserId: null };

const days = (count: number, time: string): ReminderValue => ({
  kind: "days_before",
  days: count,
  time,
});

const hours = (count: number): ReminderValue => ({ kind: "hours_before", hours: count });

beforeEach(() => {
  alerts = mockPort<IAlertRepository>();
  settings = mockPort<IReminderSettingsRepository>();
  deadlines = mockPort<IEventDeadlines>();
  outbox = mockPort<IOutboxRepository>();
  timeZones = mockPort<IParentTimeZone>();
  timeZones.of.mockResolvedValue(PARIS_TIME_ZONE);

  givenAlerts();
  alerts.lockOwnedMany.mockResolvedValue(Result.ok<Alert[], AlertsError>([]));
  settings.eventPlansFor.mockResolvedValue(Result.ok(new Map()));
  alerts.saveMany.mockResolvedValue(Result.ok());
  settings.defaultsFor.mockResolvedValue(Result.ok(Option.none()));
  settings.eventPlanFor.mockResolvedValue(Result.ok(Option.none()));
  settings.quietHoursFor.mockResolvedValue(Result.ok(Option.none()));
  givenEvent(deadlineOn("2026-11-15"));

  service = new AlertPlanningService(
    alerts,
    settings,
    deadlines,
    timeZones,
    mockUnitOfWork().unitOfWork,
    outbox,
    mockInstrumentation(),
    () => NOW,
  );
});

describe("planDefault with the parent's default reminders", () => {
  it("given a parent who never set defaults, then one pending reminder at J-2 18:00 Paris is stored and ALERT_SCHEDULED names it", async () => {
    const result = await service.planDefault(planned);

    expect(result.isSuccess).toBe(true);
    const alert = saved();
    expect(alert?.get("status").value).toBe("pending");
    expect(alert?.get("origin").value).toBe("default");
    expect(alert?.key()).toBe("d2@18:00");
    expect(alert?.get("deadlineAt")).toEqual(new Date("2026-11-15T22:59:00.000Z"));
    expect(enqueuedEvents(outbox)).toEqual([
      {
        eventType: EventTypes.ALERT_SCHEDULED,
        aggregateId: alert?.id.value ?? "",
        payload: {
          userId: PARENT,
          eventId: ALERT_EVENT,
          alertId: alert?.id.value ?? "",
          reminder: "d2@18:00",
          dueAt: "2026-11-13T17:00:00.000Z",
          origin: "default",
          actorUserId: null,
        },
      },
    ]);
  });

  it("given defaults of two reminders, then each one is planned as its own alert", async () => {
    givenDefaults(days(3, "18:00"), days(1, "07:30"));

    await service.planDefault(planned);

    expect(savedAlerts().map((alert) => alert.key())).toEqual(["d3@18:00", "d1@07:30"]);
    expect(dueTimes()).toEqual(["2026-11-12T17:00:00.000Z", "2026-11-14T06:30:00.000Z"]);
    expect(new Set(savedAlerts().map((alert) => alert.id.value)).size).toBe(2);
    expect(enqueuedEvents(outbox).map(({ eventType }) => eventType)).toEqual([
      EventTypes.ALERT_SCHEDULED,
      EventTypes.ALERT_SCHEDULED,
    ]);
  });

  it("given defaults set to no reminder, then no alert is planned", async () => {
    givenDefaults();

    await service.planDefault(planned);

    expect(alerts.saveMany).not.toHaveBeenCalled();
  });

  it("given two reminders resolving to the same instant, then they are merged into one alert", async () => {
    givenEvent(deadlineOn("2026-11-15", "17:00"));
    givenDefaults(days(0, "15:00"), hours(2));

    await service.planDefault(planned);

    expect(savedAlerts().map((alert) => alert.key())).toEqual(["d0@15:00"]);
    expect(dueTimes()).toEqual(["2026-11-15T14:00:00.000Z"]);
  });

  it("given an hours-before reminder and a deadline without time, then only the reminders in days are planned", async () => {
    givenDefaults(hours(3), days(1, "19:00"));

    await service.planDefault(planned);

    expect(savedAlerts().map((alert) => alert.key())).toEqual(["d1@19:00"]);
  });

  it("given an hours-before reminder and a timed deadline, then it rings that many hours before", async () => {
    givenEvent(deadlineOn("2026-11-15", "08:30"));
    givenDefaults(hours(10));
    givenQuietHours(QUIET_HOURS_OFF);

    await service.planDefault(planned);

    expect(dueTimes()).toEqual(["2026-11-14T21:30:00.000Z"]);
  });

  it("given a reminder whose instant is already past, then it is not planned and no catch-up is sent (RF 2)", async () => {
    givenEvent(deadlineOn("2026-11-11"));
    givenDefaults(days(2, "18:00"), days(0, "07:00"));

    await service.planDefault(planned);

    expect(savedAlerts().map((alert) => alert.key())).toEqual(["d0@07:00"]);
  });

  it("given an event the agenda no longer shows (masked by a coursework, withdrawn or deleted), then every pending reminder is cancelled", async () => {
    givenAlerts(
      existingAlert(),
      existingAlert({ id: "0196a000-0000-7000-8000-0000000000a2", reminder: "d1@07:30" }),
    );
    deadlines.forUser.mockResolvedValue(Result.ok(Option.none()));

    await service.planDefault(planned);

    expect(savedAlerts().map((alert) => alert.get("status").value)).toEqual(["skipped", "skipped"]);
    expect(enqueuedEvents(outbox).map(({ eventType }) => eventType)).toEqual([
      EventTypes.ALERT_CANCELLED,
      EventTypes.ALERT_CANCELLED,
    ]);
  });

  it("given an alert cancelled by a withdrawal, when the withdrawal is lifted, then it is pending again", async () => {
    givenAlerts(existingAlert({ status: "skipped" }));

    await service.planDefault(planned);

    expect(saved()?.get("status").value).toBe("pending");
    expect(saved()?.id.value).toBe(ALERT_ID);
  });

  it("given a reminder already sent, when the agenda plans the event again for the same day, then it is never sent twice", async () => {
    givenAlerts(existingAlert({ status: "sent" }));

    await service.planDefault(planned);

    expect(saved()?.get("status").value).toBe("sent");
    expect(enqueuedEvents(outbox)).toEqual([]);
  });
});

describe("an event with reminders of its own", () => {
  it("given the parent customized the event, then its own reminders are planned with origin user and the defaults are ignored", async () => {
    givenDefaults(days(2, "18:00"));
    givenEventReminders(days(1, "07:30"), days(4, "20:00"));

    await service.planDefault(planned);

    expect(savedAlerts().map((alert) => alert.key())).toEqual(["d1@07:30", "d4@20:00"]);
    expect(savedAlerts().map((alert) => alert.get("origin").value)).toEqual(["user", "user"]);
  });

  it("given a customized event, when the defaults change, then its reminders stay as they are", async () => {
    givenEventReminders(days(1, "07:30"));
    givenDefaults(days(5, "18:00"));
    givenAlerts(
      existingAlert({ origin: "user", reminder: "d1@07:30", date: "2026-11-14", time: "07:30" }),
    );

    await service.replan(planned);

    expect(savedAlerts().map((alert) => alert.key())).toEqual(["d1@07:30"]);
    expect(saved()?.get("version")).toBe(1);
    expect(enqueuedEvents(outbox)).toEqual([]);
  });

  it("given a pending reminder the parent removed from the list, then it is cancelled", async () => {
    givenEventReminders(days(1, "07:30"));
    givenAlerts(existingAlert({ reminder: "d2@18:00" }));

    await service.replan({ ...planned, actorUserId: PARENT });

    const cancelled = savedAlerts().find((alert) => alert.key() === "d2@18:00");
    expect(cancelled?.get("status").value).toBe("skipped");
    expect(enqueuedEvents(outbox)).toContainEqual({
      eventType: EventTypes.ALERT_CANCELLED,
      aggregateId: ALERT_ID,
      payload: { userId: PARENT, alertId: ALERT_ID, eventId: ALERT_EVENT, actorUserId: PARENT },
    });
  });

  it("given a reminder already sent and removed from the list, then it stays sent", async () => {
    givenEventReminders(days(1, "07:30"));
    givenAlerts(existingAlert({ status: "sent", reminder: "d2@18:00" }));

    await service.replan(planned);

    expect(savedAlerts().find((alert) => alert.key() === "d2@18:00")).toBeUndefined();
  });
});

describe("replan when the deadline moves", () => {
  it("given a reminder already sent, when the deadline moves to another day, then a new occurrence of that reminder is planned", async () => {
    givenAlerts(existingAlert({ status: "sent" }));
    givenEvent(deadlineOn("2026-11-22"));

    await service.replan(planned);

    expect(saved()?.get("status").value).toBe("pending");
    expect(saved()?.get("time").value.at).toEqual(paris("2026-11-20", "18:00"));
    expect(saved()?.get("sentAt").isNone()).toBe(true);
    expect(saved()?.get("version")).toBe(2);
    expect(enqueuedEvents(outbox)[0]).toMatchObject({
      eventType: EventTypes.ALERT_SCHEDULED,
      payload: { dueAt: "2026-11-20T17:00:00.000Z", reminder: "d2@18:00" },
    });
  });

  it("given a reminder already sent, when only the hour of the deadline changes, then it stays sent", async () => {
    givenAlerts(existingAlert({ status: "sent" }));
    givenEvent(deadlineOn("2026-11-15", "08:00"));

    await service.replan(planned);

    expect(saved()?.get("status").value).toBe("sent");
    expect(enqueuedEvents(outbox)).toEqual([]);
  });

  it("given a reminder in hours already sent, when the deadline hour moves later the same day, then a new occurrence rings at the new instant", async () => {
    givenDefaults(hours(3));
    givenAlerts(
      existingAlert({
        reminder: "h3",
        status: "sent",
        date: "2026-11-20",
        time: "05:00",
        deadlineAt: paris("2026-11-20", "08:00"),
      }),
    );
    givenEvent(deadlineOn("2026-11-20", "17:00"));

    await service.replan(planned);

    expect(saved()?.get("status").value).toBe("pending");
    expect(saved()?.get("time").value.at).toEqual(paris("2026-11-20", "14:00"));
    expect(saved()?.get("sentAt").isNone()).toBe(true);
    expect(saved()?.get("version")).toBe(2);
    expect(enqueuedEvents(outbox)[0]).toMatchObject({
      eventType: EventTypes.ALERT_SCHEDULED,
      payload: { dueAt: "2026-11-20T13:00:00.000Z", reminder: "h3" },
    });
  });

  it("given a reminder sent at the start of quiet hours, when the event is replanned later without its deadline moving, then it stays sent", async () => {
    givenDefaults(hours(2));
    givenQuietHours({ enabled: true, start: "09:00", end: "11:00" });
    givenAlerts(
      existingAlert({
        reminder: "h2",
        status: "sent",
        date: "2026-11-10",
        time: "09:00",
        deadlineAt: paris("2026-11-10", "12:00"),
      }),
    );
    givenEvent(deadlineOn("2026-11-10", "12:00"));

    await service.replan(planned);

    expect(savedAlerts().map((alert) => alert.get("status").value)).not.toContain("pending");
    expect(enqueuedEvents(outbox)).toEqual([]);
  });

  it("given a reminder already sent, when the deadline moves and the new instant has no room outside quiet hours, then it stays sent", async () => {
    givenDefaults(hours(1));
    givenQuietHours({ enabled: true, start: "09:30", end: "23:00" });
    givenAlerts(
      existingAlert({
        reminder: "h1",
        status: "sent",
        date: "2026-11-10",
        time: "08:00",
        deadlineAt: paris("2026-11-10", "09:00"),
      }),
    );
    givenEvent(deadlineOn("2026-11-10", "12:00"));

    await service.replan(planned);

    expect(savedAlerts().map((alert) => alert.get("status").value)).not.toContain("pending");
    expect(enqueuedEvents(outbox)).toEqual([]);
  });

  it("given a reminder in hours already sent, when the deadline moves so its new instant is already past, then it stays sent and nothing rings again", async () => {
    givenDefaults(hours(3));
    givenAlerts(
      existingAlert({
        reminder: "h3",
        status: "sent",
        date: "2026-11-10",
        time: "08:00",
        deadlineAt: paris("2026-11-10", "11:00"),
      }),
    );
    givenEvent(deadlineOn("2026-11-10", "10:30"));

    await service.replan(planned);

    expect(savedAlerts().map((alert) => alert.get("status").value)).not.toContain("pending");
    expect(savedAlerts().map((alert) => alert.get("status").value)).not.toContain("skipped");
    expect(enqueuedEvents(outbox)).toEqual([]);
  });

  it("given a pending reminder in days, when the deadline moves, then it is recalculated from the new day", async () => {
    givenEventReminders(days(1, "07:30"));
    givenAlerts(
      existingAlert({ origin: "user", reminder: "d1@07:30", date: "2026-11-14", time: "07:30" }),
    );
    givenEvent(deadlineOn("2026-11-20"));

    await service.replan({ ...planned, actorUserId: PARENT });

    expect(saved()?.get("time").value.at).toEqual(paris("2026-11-19", "07:30"));
    expect(saved()?.get("version")).toBe(2);
    expect(enqueuedEvents(outbox)[0]).toMatchObject({
      eventType: EventTypes.ALERT_SCHEDULED,
      payload: { origin: "user", actorUserId: PARENT },
    });
  });

  it("given a pending reminder in hours, when the deadline hour moves, then it follows the new hour", async () => {
    givenEventReminders(hours(3));
    givenAlerts(
      existingAlert({
        origin: "user",
        reminder: "h3",
        date: "2026-11-15",
        time: "14:00",
        deadlineAt: paris("2026-11-15", "17:00"),
      }),
    );
    givenEvent(deadlineOn("2026-11-15", "18:00"));

    await service.replan(planned);

    expect(saved()?.get("time").value.at).toEqual(paris("2026-11-15", "15:00"));
    expect(saved()?.get("status").value).toBe("pending");
  });

  it("given a reminder on the deadline day, when the deadline moves earlier than it, then it is skipped", async () => {
    givenEventReminders(days(0, "18:00"));
    givenAlerts(
      existingAlert({ origin: "user", reminder: "d0@18:00", date: "2026-11-15", time: "18:00" }),
    );
    givenEvent(deadlineOn("2026-11-15", "08:00"));

    await service.replan(planned);

    expect(saved()?.get("status").value).toBe("skipped");
    expect(enqueuedEvents(outbox)).toEqual([
      {
        eventType: EventTypes.ALERT_SKIPPED,
        aggregateId: ALERT_ID,
        payload: { userId: PARENT, alertId: ALERT_ID, actorUserId: null },
      },
    ]);
  });

  it("given a reminder on the day DST starts, then it rings at 18:00 Paris summer time", async () => {
    givenEvent(deadlineOn("2027-03-28"));
    givenDefaults(days(0, "18:00"));

    await service.replan(planned);

    expect(dueTimes()).toEqual(["2027-03-28T16:00:00.000Z"]);
  });

  it("given a parent's reminder sent 1 day before at 02:30, when the deadline moves to the day after the spring change, then the new occurrence falls at 03:30 Paris", async () => {
    givenEventReminders(days(1, "02:30"));
    givenQuietHours(QUIET_HOURS_OFF);
    givenAlerts(
      existingAlert({
        status: "sent",
        origin: "user",
        reminder: "d1@02:30",
        date: "2026-11-14",
        time: "02:30",
      }),
    );
    givenEvent(deadlineOn("2027-03-29"));

    await service.replan(planned);

    expect(saved()?.get("time").value).toEqual({ at: new Date("2027-03-28T01:30:00.000Z") });
  });
});

describe("the hour repeated when Paris goes back to winter time", () => {
  it("given reminders 6 and 7 hours before a deadline at 08:00 on 2027-10-31, then each rings at its own instant through the repeated hour", async () => {
    givenEvent(deadlineOn("2027-10-31", "08:00"));
    givenDefaults(hours(6), hours(7));
    givenQuietHours(QUIET_HOURS_OFF);

    await service.replan(planned);

    expect(savedAlerts().map((alert) => alert.key())).toEqual(["h6", "h7"]);
    expect(dueTimes()).toEqual(["2027-10-31T01:00:00.000Z", "2027-10-31T00:00:00.000Z"]);
  });
});

describe("a done deadline", () => {
  it("given pending reminders, when the homework is done, then they are cancelled and none is replanned", async () => {
    givenAlerts(existingAlert());
    givenEvent(deadlineOn("2026-11-22", undefined, true));

    await service.replan(planned);

    expect(savedAlerts().map((alert) => alert.get("status").value)).toEqual(["skipped"]);
    expect(enqueuedEvents(outbox).map(({ eventType }) => eventType)).toEqual([
      EventTypes.ALERT_CANCELLED,
    ]);
  });

  it("given a reminder already sent, when the homework is done, then it stays sent", async () => {
    givenAlerts(existingAlert({ status: "sent" }));
    givenEvent(deadlineOn("2026-11-22", undefined, true));

    await service.replan(planned);

    expect(alerts.saveMany).not.toHaveBeenCalled();
  });
});

describe("a deadline still to review", () => {
  it("given default reminders, when its date is corrected, then no reminder is planned and pending ones are cancelled", async () => {
    givenDefaults(days(2, "18:00"));
    givenAlerts(existingAlert());
    givenEvent(deadlineOn("2026-11-13", undefined, false, true));

    await service.replan(planned);

    expect(savedAlerts().map((alert) => alert.get("status").value)).toEqual(["skipped"]);
  });

  it("given reminders set on the event, when its date moves earlier, then they follow the corrected date", async () => {
    givenEventReminders(days(1, "20:00"));
    givenAlerts(existingAlert({ reminder: "d1@20:00", origin: "user" }));
    givenEvent(deadlineOn("2026-11-13", undefined, false, true));

    await service.replan(planned);

    expect(dueTimes()).toEqual(["2026-11-12T19:00:00.000Z"]);
  });
});

describe("cancel", () => {
  it("given pending and sent reminders, when the parent deletes the event, then only the pending ones are cancelled", async () => {
    givenAlerts(
      existingAlert(),
      existingAlert({
        id: "0196a000-0000-7000-8000-0000000000a2",
        reminder: "d1@07:30",
        status: "sent",
      }),
    );

    await service.cancel(ALERT_EVENT, PARENT);

    expect(savedAlerts().map((alert) => alert.key())).toEqual(["d2@18:00"]);
    expect(saved()?.get("status").value).toBe("skipped");
    expect(enqueuedEvents(outbox)).toEqual([
      {
        eventType: EventTypes.ALERT_CANCELLED,
        aggregateId: ALERT_ID,
        payload: { userId: PARENT, alertId: ALERT_ID, eventId: ALERT_EVENT, actorUserId: PARENT },
      },
    ]);
  });
});

describe("quiet hours", () => {
  it("given a reminder due at midnight and the default quiet hours, then it rings at 07:00 when they end", async () => {
    givenDefaults(hours(8));
    givenEvent(deadlineOn("2026-11-15", "08:00"));

    await service.planDefault(planned);

    expect(dueTimes()).toEqual([paris("2026-11-15", "07:00").toISOString()]);
    expect(saved()?.get("status").value).toBe("pending");
  });

  it("given the end of the quiet hours comes after the deadline, then the reminder rings the evening before, when they start", async () => {
    givenDefaults(hours(2));
    givenEvent(deadlineOn("2026-11-15", "06:30"));

    await service.planDefault(planned);

    expect(dueTimes()).toEqual([paris("2026-11-14", "21:00").toISOString()]);
  });

  it("given the parent turned quiet hours off, then the reminder rings at midnight", async () => {
    givenQuietHours({ enabled: false, start: "21:00", end: "07:00" });
    givenDefaults(hours(8));
    givenEvent(deadlineOn("2026-11-15", "08:00"));

    await service.planDefault(planned);

    expect(dueTimes()).toEqual([paris("2026-11-15", "00:00").toISOString()]);
  });

  it("given the parent's own quiet hours, then the reminder waits for their end", async () => {
    givenQuietHours({ enabled: true, start: "22:30", end: "06:30" });
    givenDefaults(hours(8));
    givenEvent(deadlineOn("2026-11-15", "08:00"));

    await service.planDefault(planned);

    expect(dueTimes()).toEqual([paris("2026-11-15", "06:30").toISOString()]);
  });

  it("given two night reminders moved to the same morning, then the parent gets one alert", async () => {
    givenDefaults(hours(8), hours(10));
    givenEvent(deadlineOn("2026-11-15", "08:00"));

    await service.planDefault(planned);

    expect(dueTimes()).toEqual([paris("2026-11-15", "07:00").toISOString()]);
  });
});

describe("late deadlines", () => {
  const MINUTE_AFTER_NOW = new Date(NOW.getTime() + 60_000).toISOString();

  it("given a deadline added after every reminder has passed, then one alert rings in the next minute", async () => {
    givenEvent(deadlineOn("2026-11-10", "18:00"));

    await service.planDefault(planned);

    expect(dueTimes()).toEqual([MINUTE_AFTER_NOW]);
    expect(saved()?.get("status").value).toBe("pending");
    expect(enqueuedEvents(outbox).map(({ eventType }) => eventType)).toEqual([
      EventTypes.ALERT_SCHEDULED,
    ]);
  });

  it("given a deadline less than 30 minutes away, then no alert is planned", async () => {
    givenEvent(deadlineOn("2026-11-10", "10:20"));

    await service.planDefault(planned);

    expect(savedAlerts().filter((alert) => alert.isPending())).toEqual([]);
  });

  it("given the parent was already alerted for this deadline, then no late alert is added", async () => {
    givenEvent(deadlineOn("2026-11-10", "18:00"));
    givenAlerts(
      existingAlert({ date: "2026-11-09", time: "18:00", status: "sent", reminder: "d1@18:00" }),
    );
    givenDefaults(days(1, "18:00"));

    await service.planDefault(planned);

    expect(savedAlerts().filter((alert) => alert.isPending())).toEqual([]);
  });

  it("given an alert of this deadline is due and being sent, then a replan keeps it as is", async () => {
    givenEvent(deadlineOn("2026-11-10", "23:59"));
    givenEventReminders(days(0, "09:59"), days(1, "18:00"));
    givenAlerts(
      existingAlert({
        origin: "user",
        reminder: "d0@09:59",
        date: "2026-11-10",
        time: "09:59",
      }),
    );

    await service.replan(planned);

    expect(dueTimes()).toEqual([paris("2026-11-10", "09:59").toISOString()]);
  });

  it("given an alert due inside the quiet hours and being sent, when the parent edits the reminders, then it keeps its time and version so it is sent once", async () => {
    const night = new AlertPlanningService(
      alerts,
      settings,
      deadlines,
      timeZones,
      mockUnitOfWork().unitOfWork,
      outbox,
      mockInstrumentation(),
      () => paris("2026-11-10", "01:37"),
    );
    givenEvent(deadlineOn("2026-11-10", "23:59"));
    givenEventReminders(days(0, "01:36"), days(1, "18:00"));
    givenAlerts(
      existingAlert({
        origin: "user",
        reminder: "d0@01:36",
        date: "2026-11-10",
        time: "01:36",
        deadlineAt: paris("2026-11-10", "23:59"),
      }),
    );

    await night.replan({ ...planned, actorUserId: PARENT });

    expect(dueTimes()).toEqual([paris("2026-11-10", "01:36").toISOString()]);
    expect(saved()?.get("version")).toBe(1);
    expect(saved()?.get("status").value).toBe("pending");
    expect(enqueuedEvents(outbox)).toEqual([]);
  });

  it("given the late alert is already planned, then a replan keeps it as is", async () => {
    givenEvent(deadlineOn("2026-11-10", "18:00"));
    givenAlerts(
      existingAlert({
        date: "2026-11-10",
        time: "10:00",
        deadlineAt: paris("2026-11-10", "18:00"),
      }),
    );

    await service.replan(planned);

    expect(dueTimes()).toEqual([paris("2026-11-10", "10:00").toISOString()]);
    expect(saved()?.get("status").value).toBe("pending");
    expect(enqueuedEvents(outbox)).toEqual([]);
  });

  it("given the parent asked for no reminder at all, then no late alert is added", async () => {
    givenDefaults();
    givenEvent(deadlineOn("2026-11-10", "18:00"));

    await service.planDefault(planned);

    expect(savedAlerts()).toEqual([]);
  });

  it("given a deadline added late at night for the morning, then its alert waits for the end of the quiet hours", async () => {
    const lateNight = paris("2026-11-10", "22:30");
    const nightService = new AlertPlanningService(
      alerts,
      settings,
      deadlines,
      timeZones,
      mockUnitOfWork().unitOfWork,
      outbox,
      mockInstrumentation(),
      () => lateNight,
    );
    givenEvent(deadlineOn("2026-11-11", "08:00"));

    await nightService.planDefault(planned);

    expect(dueTimes()).toEqual([paris("2026-11-11", "07:00").toISOString()]);
  });
});

const wallIn = (timeZone: string) => (date: string, time: string) =>
  zonedWallTimeToUtc(date, time, timeZone).unwrapOr(new Date(Number.NaN));

const PARENTS = [
  ["Montreal", "America/Toronto"],
  ["Casablanca", "Africa/Casablanca"],
] as const;

const preferenceChanged = (timeZone: string) => ({
  eventType: EventTypes.ASSISTANT_PREFERENCE_CHANGED,
  dateOccurred: NOW,
  aggregateId: PARENT,
  payload: { userId: PARENT, locale: "fr", timeZone, country: null, extractionEnabled: true },
});

describe("a parent outside Paris", () => {
  it.each(PARENTS)(
    "given a parent in %s and a reminder the day before at 18:00, then it rings at 18:00 of the parent's zone",
    async (_city, timeZone) => {
      const local = wallIn(timeZone);
      timeZones.of.mockResolvedValue(timeZone);
      givenDefaults(days(1, "18:00"));
      givenQuietHours(QUIET_HOURS_OFF);
      givenEvent({ ...deadlineOn("2026-11-15"), deadlineAt: local("2026-11-15", "23:59") });

      await service.planDefault(planned);

      expect(timeZones.of).toHaveBeenCalledWith(PARENT);
      expect(dueTimes()).toEqual([local("2026-11-14", "18:00").toISOString()]);
    },
  );

  it.each(PARENTS)(
    "given a parent in %s and a reminder falling at 22:30 of the parent's evening, then it waits for 07:00 of the parent's morning",
    async (_city, timeZone) => {
      const local = wallIn(timeZone);
      timeZones.of.mockResolvedValue(timeZone);
      givenDefaults(days(1, "22:30"));
      givenEvent({
        ...deadlineOn("2026-11-15", "08:00"),
        deadlineAt: local("2026-11-15", "08:00"),
      });

      await service.planDefault(planned);

      expect(dueTimes()).toEqual([local("2026-11-15", "07:00").toISOString()]);
    },
  );

  it("given a reminder planned in Paris and the parent who moves to Montreal, then the preference event replans it at 18:00 in Montreal", async () => {
    givenDefaults(days(1, "18:00"));
    givenQuietHours(QUIET_HOURS_OFF);
    await service.planDefault(planned);
    const planned18InParis = saved();
    expect(dueTimes()).toEqual([paris("2026-11-14", "18:00").toISOString()]);

    timeZones.of.mockResolvedValue("America/Toronto");
    alerts.lockOwnedMany.mockResolvedValue(
      Result.ok<Alert[], AlertsError>(planned18InParis ? [planned18InParis] : []),
    );
    deadlines.upcomingFor.mockResolvedValue(
      Result.ok([{ ...deadlineOn("2026-11-15"), eventId: ALERT_EVENT }]),
    );
    const handler = onParentTimeZoneChanged({ AlertPlanningService: service });

    await handler.handle(preferenceChanged("America/Toronto"));

    expect(saved()?.get("time").value.at).toEqual(wallIn("America/Toronto")("2026-11-14", "18:00"));
    expect(enqueuedEvents(outbox).at(-1)?.payload).toMatchObject({
      dueAt: "2026-11-14T23:00:00.000Z",
      actorUserId: PARENT,
    });
  });

  it("given the preference event without a change of zone, then nothing is rescheduled", async () => {
    givenDefaults(days(1, "18:00"));
    givenQuietHours(QUIET_HOURS_OFF);
    await service.planDefault(planned);
    const existing = saved();
    const scheduled = enqueuedEvents(outbox).length;
    alerts.lockOwnedMany.mockResolvedValue(
      Result.ok<Alert[], AlertsError>(existing ? [existing] : []),
    );
    deadlines.upcomingFor.mockResolvedValue(
      Result.ok([{ ...deadlineOn("2026-11-15"), eventId: ALERT_EVENT }]),
    );

    await onParentTimeZoneChanged({ AlertPlanningService: service }).handle(
      preferenceChanged(PARIS_TIME_ZONE),
    );

    expect(enqueuedEvents(outbox)).toHaveLength(scheduled);
  });
});
