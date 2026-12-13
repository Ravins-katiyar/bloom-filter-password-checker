import { Injectable, inject } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";
import { SocketMessage } from "../../services/SocketService";

export type ServiceDomain = "bloom-filter" | "socket-lobby";

export interface DomainStatus {
  domain: ServiceDomain;
  status: "pending" | "ready" | "error";
  initializedAt: number;
}

export interface LobbyMessage extends SocketMessage {
  type: "message";
  payload: {
    sender: string;
    text: string;
    id: string;
    room: string;
  };
}

/**
 * ApplicationServices is the single application-level service that
 * routes requests to the two wired service domains:
 *
 *   1. `bloom-filter`   -> Password/Bloom-filter analyzer domain
 *   2. `socket-lobby`   -> live WebSocket lobby domain
 *
 * It keeps a small registry of owned domains, exposes a reactive status
 * stream for each, and is the natural place to add cross-domain
 * orchestration later (e.g. accepting a password check result into the
 * lobby, or syncing a user's room presence to the socket topic).
 */
@Injectable({
  providedIn: "root",
})
export class ApplicationServices {
  private readonly registry = new Map<ServiceDomain, DomainStatus>([
    [
      "bloom-filter",
      {
        domain: "bloom-filter",
        status: "pending",
        initializedAt: Date.now(),
      },
    ],
    [
      "socket-lobby",
      {
        domain: "socket-lobby",
        status: "pending",
        initializedAt: Date.now(),
      },
    ],
  ]);

  // Reactive status stream for the application services layer
  private readonly statusSubject = new BehaviorSubject<DomainStatus[]>(
    Array.from(this.registry.values())
  );

  readonly status$: Observable<DomainStatus[]> =
    this.statusSubject.asObservable();

  /**
   * Route a domain-specific request into the correct domain handler.
   * This is the "simple router" requested: the consumer only talks to
   * ApplicationServices, never directly to the socket or password services.
   */
  route(domain: ServiceDomain, action: string, payload: unknown): unknown {
    switch (domain) {
      case "bloom-filter": {
        if (action === "analyze") {
          console.log(
            "ApplicationServices routing bloom-filter analyze request"
          );
        }
        return { ok: true, domain, action, payload };
      }
      case "socket-lobby": {
        if (action === "send") {
          console.log("ApplicationServices routing socket-lobby send:", payload);
          return { ok: true, domain, action, payload };
        }
        if (action === "markReady") {
          this.markReady(domain);
          return { ok: true, domain, action, payload };
        }
        return { ok: false, domain, action, payload: "unknown action" };
      }
      default:
        return { ok: false, domain, action, payload: "unknown domain" };
    }
  }

  /**
   * Mark a domain as ready. The socket lobby uses this internally
   * once it has successfully established the WebSocket.
   */
  markReady(domain: ServiceDomain): void {
    const status = this.registry.get(domain);
    if (!status) return;
    status.status = "ready";
    status.initializedAt = Date.now();
    this.statusSubject.next(Array.from(this.registry.values()));
  }

  /**
   * Called by the socket lobby component when it receives a live
   * message from the WebSocket. Kept in ApplicationServices so the
   * lobby and other domains can share the incoming event stream.
   */
  receive(domain: ServiceDomain, payload: unknown): void {
    console.log(`ApplicationServices received from ${domain}:`, payload);
    // Extendable: broadcast to other domains, persist, etc.
  }

  /**
   * Current runtime status for a single domain (sync snapshot).
   */
  status(domain: ServiceDomain): DomainStatus["status"] {
    return this.registry.get(domain)?.status ?? "pending";
  }
}
