declare module 'sockjs-client' {
  interface SockJSOptions {
    server?: string;
    sessionId?: number | (() => number);
    transports?: string[];
  }

  class SockJS {
    constructor(url: string, protocols?: string[], options?: SockJSOptions);
    send(data: string): void;
    close(code?: number, reason?: string): void;
    onopen: (event: any) => void;
    onclose: (event: any) => void;
    onmessage: (event: any) => void;
    onerror: (event: any) => void;
  }

  export = SockJS;
}
