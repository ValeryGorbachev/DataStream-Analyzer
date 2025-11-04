import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { ProgressMessage } from '../models/analysis-result.model';

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private client: Client;
  private progressSubject = new BehaviorSubject<ProgressMessage | null>(null);
  private connected = new BehaviorSubject<boolean>(false);
  private subscription: StompSubscription | null = null;

  constructor() {
    this.client = new Client({
      webSocketFactory: () => new (SockJS as any)('http://localhost:8080/ws'),
      reconnectDelay: 5000
    });

    this.client.onConnect = () => {
      this.connected.next(true);
    };

    this.client.onDisconnect = () => {
      this.connected.next(false);
    };
  }

  connect(sessionId: string): Observable<boolean> {
    if (!this.client.active) {
      this.client.activate();
    }

    // Подписка создаётся только после успешного соединения
    this.client.onConnect = () => {
      this.connected.next(true);

      if (this.subscription) {
        this.subscription.unsubscribe();
      }

      this.subscription = this.client.subscribe(
          `/topic/progress/${sessionId}`,
          (message: IMessage) => {
            const progress: ProgressMessage = JSON.parse(message.body);
            this.progressSubject.next(progress);
          }
      );
    };

    this.client.onStompError = (frame) => {
      console.error('STOMP error: ', frame);
      this.connected.next(false);
    };

    this.client.onDisconnect = () => {
      this.connected.next(false);
    };

    return this.connected.asObservable();
  }

  disconnect() {
    if (this.subscription) {
      this.subscription.unsubscribe();
      this.subscription = null;
    }
    this.client.deactivate();
  }

  getProgress(): Observable<ProgressMessage | null> {
    return this.progressSubject.asObservable();
  }

  isConnected(): Observable<boolean> {
    return this.connected.asObservable();
  }
}
