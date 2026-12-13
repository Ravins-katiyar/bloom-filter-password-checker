import { Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { SocketService, SocketMessage } from "../../services/SocketService";
import { ApplicationServices } from "../../services/application-services/application-services";

export interface LobbyMessage extends SocketMessage {
  type: "message";
  payload: {
    sender: string;
    text: string;
    id: string;
    room: string;
  };
}

@Component({
  selector: "app-socket-lobby",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./socket-lobby.html",
  styleUrl: "./socket-lobby.css",
})
export class SocketLobby implements OnInit {
  readonly socketService = inject(SocketService);
  readonly appServices = inject(ApplicationServices);

  messages: LobbyMessage[] = [];
  draft = "";

  ngOnInit(): void {
    this.appServices.markReady("socket-lobby");

    this.socketService.connect();

    this.socketService
      .messages$
      .subscribe((msg: SocketMessage) => {
        let payload: unknown = msg.payload;

        // If the backend sends a plain string (e.g. ChatController
        // returns the raw string), normalise it into a lobby message.
        if (typeof payload === "string") {
          payload = {
            sender: "System",
            text: payload,
            id: `system-${Date.now()}`,
            room: "lobby",
          };
        } else if (
          payload &&
          typeof payload === "object" &&
          "text" in payload &&
          typeof (payload as { text: unknown }).text === "string"
        ) {
          // Backend returns { message: "..." } style payloads from ChatController
          if ("message" in payload && typeof (payload as any).message === "string") {
            payload = {
              sender: "System",
              text: (payload as any).message,
              id: `system-${Date.now()}`,
              room: "lobby",
            };
          }
        }

        const lobbyPayload = payload as LobbyMessage["payload"];

        this.messages = [
          ...this.messages,
          {
            type: "message",
            timestamp: Date.now(),
            payload: lobbyPayload,
          },
        ];
      });
  }

  sendMessage(): void {
    const text = this.draft.trim();
    if (!text) return;

    this.socketService.sendMessage("/app/chat.send", {
      sender: "you",
      text,
      id: `local-${Date.now()}`,
      room: "lobby",
    });

    this.draft = "";
  }

  clearMessages(): void {
    this.messages = [];
  }
}
