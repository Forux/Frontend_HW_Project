import cors from 'cors';
import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { applyBalanceChange, getCardAuthData, getCardSnapshot, listCardSnapshots } from './db.js';

const app = express();
const PORT = process.env.PORT ?? 4000;

app.use(cors());
app.use(express.json());

const sessionTokens = new Map<string, string>();
const challengeNonces = new Map<string, string>();

interface AuthenticatedResponseLocals {
  cardId: string;
}

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.post('/api/auth/challenge', async (req: Request, res: Response) => {
  const cardId = typeof req.body?.cardId === 'string' ? req.body.cardId : '';
  if (!cardId) {
    return res.status(400).json({ error: 'cardId required' });
  }

  const authData = await getCardAuthData(cardId);
  if (!authData) {
    return res.status(404).json({ error: 'card not found' });
  }

  const nonce = crypto.randomBytes(16).toString('base64url');
  challengeNonces.set(cardId, nonce);

  // Return salt so client can derive SHA-256(salt + PIN) and HMAC proof; PIN itself is never sent.
  return res.json({
    cardId: authData.cardId,
    salt: authData.pinSalt,
    nonce,
  });
});

app.post('/api/auth/verify', async (req: Request, res: Response) => {
  const cardId = typeof req.body?.cardId === 'string' ? req.body.cardId : '';
  const proof = typeof req.body?.proof === 'string' ? req.body.proof : '';

  if (!cardId || !proof) {
    return res.status(400).json({ error: 'cardId and proof required' });
  }

  const authData = await getCardAuthData(cardId);
  if (!authData) {
    return res.status(404).json({ error: 'card not found' });
  }

  const nonce = challengeNonces.get(cardId);
  if (!nonce) {
    return res.status(400).json({ error: 'no active challenge' });
  }

  const expected = hmacProof(authData.pinHash, nonce);
  const matches = constantTimeMatch(proof, expected);
  if (!matches) {
    return res.status(401).json({ error: 'invalid credentials' });
  }

  challengeNonces.delete(cardId);

  const token = crypto.randomUUID();
  sessionTokens.set(token, cardId);

  const cards = await listCardSnapshots();
  const cardMeta = cards.find((card) => card.id === cardId);

  return res.json({
    token,
    cardId,
    card: cardMeta,
  });
});

app.get(
  '/api/auth/session',
  requireAuth,
  (_req: Request, res: Response<unknown, AuthenticatedResponseLocals>) => {
    res.json({ cardId: res.locals.cardId });
  }
);

app.get(
  '/api/account',
  requireAuth,
  async (_req: Request, res: Response<unknown, AuthenticatedResponseLocals>) => {
    const card = await getCardSnapshot(res.locals.cardId);
    if (!card) {
      return res.status(404).json({ error: 'account not found' });
    }
    return res.json(card);
  }
);

app.post(
  '/api/account/deposit',
  requireAuth,
  async (req: Request, res: Response<unknown, AuthenticatedResponseLocals>) => {
    const amount = Number(req.body?.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'amount must be positive number' });
    }
    try {
      const updated = await applyBalanceChange({
        cardId: res.locals.cardId,
        amount,
        type: 'deposit',
      });
      return res.json(updated);
    } catch (error) {
      return res.status(400).json({ error: error instanceof Error ? error.message : 'deposit failed' });
    }
  }
);

app.post(
  '/api/account/withdraw',
  requireAuth,
  async (req: Request, res: Response<unknown, AuthenticatedResponseLocals>) => {
    const amount = Number(req.body?.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'amount must be positive number' });
    }
    try {
      const updated = await applyBalanceChange({
        cardId: res.locals.cardId,
        amount,
        type: 'withdrawal',
      });
      return res.json(updated);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'withdraw failed';
      const status = message.toLowerCase().includes('insufficient') ? 400 : 500;
      return res.status(status).json({ error: message });
    }
  }
);

function requireAuth(req: Request, res: Response<unknown, AuthenticatedResponseLocals>, next: NextFunction): void {
  const header = req.get('authorization') ?? '';
  const [, token] = header.split(' ');
  if (!token || !sessionTokens.has(token)) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  res.locals.cardId = sessionTokens.get(token) as string;
  next();
}

function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  // just to be sure we do not leak time differences for attackers
  return crypto.timingSafeEqual(bufA, bufB);
}

function hmacProof(secret: string, message: string): string {
  return crypto.createHmac('sha256', secret).update(message).digest('base64url');
}

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
