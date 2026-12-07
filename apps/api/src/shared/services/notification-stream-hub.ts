import type { IInstrumentation } from "@packages/ddd-kit";
import { UserStreamMessage } from "@packages/events/user-stream-message";
import { PgListener, type PgListenerOptions } from "@packages/outbox/pg-listener";
import { z } from "zod";
import type { Logger } from "../logger";

export const USER_STREAM_CHANNEL = "user_stream";

export const MAX_STREAMS_PER_USER = 5;

type StreamHandle = (message: UserStreamMessage) => void;

interface StreamSubscriber {
  onSignal: StreamHandle;
  onEvicted: () => void;
}

const UserStreamNotification = z.object({ userId: z.string(), message: UserStreamMessage });

export function userStreamNotification(userId: string, message: UserStreamMessage): string {
  return JSON.stringify({ userId, message });
}

function parseNotification(payload: string | undefined) {
  if (payload === undefined) return undefined;

  try {
    const parsed = UserStreamNotification.safeParse(JSON.parse(payload));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

export class NotificationStreamHub {
  private readonly subscribers = new Map<string, Set<StreamSubscriber>>();
  private readonly listener: PgListener;
  private listening: Promise<void> | undefined;

  constructor(
    private readonly logger: Logger,
    databaseUrl: string,
    private readonly instrumentation: IInstrumentation,
    options: PgListenerOptions = {},
  ) {
    this.listener = new PgListener(
      {
        channel: USER_STREAM_CHANNEL,
        label: "notification stream hub",
        owner: "NotificationStreamHub",
        connectionString: databaseUrl,
        onNotification: (payload) => this.dispatch(payload),
      },
      logger,
      instrumentation,
      options,
    );
  }

  subscribe(userId: string, onSignal: StreamHandle, onEvicted: () => void = () => {}): () => void {
    const existing = this.subscribers.get(userId) ?? new Set<StreamSubscriber>();
    this.evictOldestBeyondCap(existing);
    const subscriber = { onSignal, onEvicted };
    existing.add(subscriber);
    this.subscribers.set(userId, existing);
    return () => {
      const subscribers = this.subscribers.get(userId);
      if (!subscribers) return;
      subscribers.delete(subscriber);
      if (subscribers.size === 0) this.subscribers.delete(userId);
    };
  }

  private evictOldestBeyondCap(subscribers: Set<StreamSubscriber>): void {
    for (const oldest of subscribers) {
      if (subscribers.size < MAX_STREAMS_PER_USER) return;

      subscribers.delete(oldest);
      this.logger.info("live stream replaced by a newer stream of the same user");
      this.notify(() => oldest.onEvicted());
    }
  }

  private notify(call: () => void): void {
    try {
      call();
    } catch (err) {
      this.logger.warn({ err }, "notification stream handle failed");
      this.instrumentation.capture(err);
    }
  }

  subscriberCount(userId: string): number {
    return this.subscribers.get(userId)?.size ?? 0;
  }

  dispatch(payload: string | undefined): void {
    const notification = parseNotification(payload);
    if (!notification) return;

    const subscribers = this.subscribers.get(notification.userId);
    if (!subscribers) return;
    for (const subscriber of subscribers)
      this.notify(() => subscriber.onSignal(notification.message));
  }

  start(): Promise<void> {
    this.listening ??= this.listen();
    return this.listening;
  }

  private async listen(): Promise<void> {
    await this.listener.start();
    this.logger.info("notification stream hub started");
  }

  async stop(): Promise<void> {
    this.listening = undefined;
    await this.listener.stop();
    this.subscribers.clear();
    this.logger.info("notification stream hub stopped");
  }
}
