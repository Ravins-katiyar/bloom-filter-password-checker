import { Injectable } from "@angular/core";
import { Client } from "@stomp/stompjs";
import { Observable, Subject } from "rxjs";

export interface SocketMessage {
  type: string;
  payload: unknown;
  timestamp: number;
}

@Injectable({
  providedIn: "root",
})
export class SocketService {
  private client!: Client;
  private readonly connectSubject = new Subject<void>();
  private readonly disconnectSubject = new Subject<void>();
  private readonly messageSubject = new Subject<SocketMessage>();

  // Public observable streams that the subscription component consumes
  readonly connected$: Observable<void>;
  readonly disconnected$: Observable<void>;
  readonly messages$: Observable<SocketMessage>;

  constructor() {
    this.connected$ = this.connectSubject.asObservable();
    this.disconnected$ = this.disconnectSubject.asObservable();
    this.messages$ = this.messageSubject.asObservable();
  }

  connect(): void {
    this.client = new Client({
      brokerURL: "ws://localhost:8080/ws",
      reconnectDelay: 5000,
      heartbeatOutgoing: 10000,
      heartbeatIncoming: 10000,
      onConnect: () => {
        console.log("[SocketService] Connected to Spring Boot WebSocket.");
        // Subscribe to the topic that ChatController broadcasts to
        this.client.subscribe("/topic/messages", (message) => {
          this.messageSubject.next({
            type: "message",
            payload: message.body,
            timestamp: Date.now(),
          });
        });
        this.connectSubject.next();
      },
      onDisconnect: () => {
        console.log("[SocketService] Disconnected from Spring Boot WebSocket.");
        this.disconnectSubject.next();
      },
      onStompError: (frame) => {
        console.error("[SocketService] STOMP error:", frame.headers["message"]);
      },
    });

    this.client.activate();
  }

  sendMessage(destination: string, body: unknown): void {
    if (!this.client) {
      console.warn("[SocketService] Client not connected; message dropped.");
      return;
    }
    this.client.publish({
      destination,
      body: JSON.stringify(body),
    });
  }

  disconnect(): void {
    if (this.client) {
      this.client.deactivate();
    }
  }
}
