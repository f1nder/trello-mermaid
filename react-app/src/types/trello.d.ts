declare global {
  interface TrelloIframe {
    sizeTo(element: Element): Promise<void>;
    card(field: 'desc'): Promise<{ desc: string }>;
    render(cb: () => void | Promise<void>): void;
  }

  interface TrelloPowerUpClient {
    iframe(): TrelloIframe;
  }

  interface Window {
    TrelloPowerUp?: TrelloPowerUpClient;
  }
}

export {};
