export interface ApiConfig {
  baseUrl: string;
}

export interface AuthChallengeResponse {
  cardId: string;
  salt: string;
  nonce: string;
}

export interface AuthVerifyResponse {
  token: string;
  cardId: string;
  card: CardPayload | null;
}

export interface CardPayload {
  id: string;
  holderName: string;
  cardNetwork: 'visa' | 'mastercard';
  currency: 'USD';
  balance: number;
}

interface RequestOptions {
  token?: string | null;
  body?: unknown;
}

export class ApiClient {
  private readonly baseUrl: string;

  constructor(config: ApiConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
  }

  async authChallenge(cardId: string): Promise<AuthChallengeResponse> {
    return this.post<AuthChallengeResponse>('/api/auth/challenge', { cardId });
  }

  async authVerify(cardId: string, proof: string): Promise<AuthVerifyResponse> {
    return this.post<AuthVerifyResponse>('/api/auth/verify', { cardId, proof });
  }

  async fetchAccount(token: string): Promise<CardPayload> {
    return this.get<CardPayload>('/api/account', { token });
  }

  async deposit(token: string, amount: number): Promise<CardPayload> {
    return this.post<CardPayload>('/api/account/deposit', { amount }, { token });
  }

  async withdraw(token: string, amount: number): Promise<CardPayload> {
    return this.post<CardPayload>('/api/account/withdraw', { amount }, { token });
  }

  private async get<T>(path: string, options?: RequestOptions): Promise<T> {
    const response = await fetch(this.baseUrl + path, {
      method: 'GET',
      headers: this.headers(options?.token),
    });
    return this.handleResponse<T>(response);
  }

  private async post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    const response = await fetch(this.baseUrl + path, {
      method: 'POST',
      headers: this.headers(options?.token),
      body: body ? JSON.stringify(body) : undefined,
    });
    return this.handleResponse<T>(response);
  }

  private headers(token?: string | null): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.authorization = `Bearer ${token}`;
    }
    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorBody = (await safeJson(response)) as { error?: unknown } | null;
      const message = typeof errorBody?.error === 'string' ? errorBody.error : response.statusText;
      throw new Error(message);
    }
    return response.json() as Promise<T>;
  }
}

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
