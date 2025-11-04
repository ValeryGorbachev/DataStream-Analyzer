declare module 'stompjs' {
  interface StompConfig {
    debug?: boolean;
    heartbeat_in?: number;
    heartbeat_out?: number;
    reconnect_delay?: number;
  }

  interface StompFrame {
    command: string;
    headers: { [key: string]: string };
    body: string;
  }

  interface StompSubscription {
    id: string;
    unsubscribe(): void;
  }

  interface StompClient {
    connect(headers: any, connectCallback: (frame: StompFrame) => void, errorCallback?: (error: any) => void): void;
    disconnect(disconnectCallback?: () => void): void;
    send(destination: string, headers?: any, body?: string): void;
    subscribe(destination: string, callback: (message: StompFrame) => void, headers?: any): StompSubscription;
    unsubscribe(id: string): void;
  }

  function over(ws: any): StompClient;
  function over(url: string): StompClient;
  function over(ws: any, protocols: string[]): StompClient;
  function over(url: string, protocols: string[]): StompClient;

  export { over, StompClient, StompFrame, StompSubscription, StompConfig };
}
