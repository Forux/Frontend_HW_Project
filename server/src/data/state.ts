// Seeded in-memory state for the mock ATM backend.
// Test PINs (client uses these for auth): 1111..6666 map to the six cards in order below.
// pinHash is SHA-256(salt + pin) encoded as base64url.
export const seedState = {
  version: 1,
  cards: [
    {
      id: 'card-1',
      holderName: 'Peter Parker',
      cardNetwork: 'star',
      currency: 'USD',
      balance: 1200,
      pinSalt: 'Z5tuiLY8SMdF0Q-Z',
      pinHash: '4gRipVM0i_Od81ooYHN0hs7sU2yrwbuefYytUrAnCTM',
    },
    {
      id: 'card-2',
      holderName: 'Blake Pulse',
      cardNetwork: 'pulse',
      currency: 'USD',
      balance: 950,
      pinSalt: '323Bw8dEEhp92Y_X',
      pinHash: '2q5mLmSDFiylohWLFJqKWIaSAyAW4-5z7xeiwDDJqcQ',
    },
    {
      id: 'card-3',
      holderName: 'Casey Maestro',
      cardNetwork: 'maestro',
      currency: 'USD',
      balance: 780,
      pinSalt: 'o9SdchcIitkp_cyl',
      pinHash: 'iA3JY2FBbttZw8Bc1KTRRMpimbiOIUGhgmRBRAuKl0o',
    },
    {
      id: 'card-4',
      holderName: 'Dakota MasterCard',
      cardNetwork: 'mastercard',
      currency: 'USD',
      balance: 640,
      pinSalt: '1juS5vo4ro_phAxk',
      pinHash: 'E37EFp_7iKNR7yV9yZftBe9yG7nWoGek9eZcvWRvHY4',
    },
    {
      id: 'card-5',
      holderName: 'Emerson Plus',
      cardNetwork: 'plus',
      currency: 'USD',
      balance: 410,
      pinSalt: 'howwdmXaTwItMAn6',
      pinHash: '6MaQCffVbpTX8LhQKVBsJaz97fGfumip8lx4zytWQ7s',
    },
    {
      id: 'card-6',
      holderName: 'Finley Visa',
      cardNetwork: 'visa',
      currency: 'USD',
      balance: 1330,
      pinSalt: 'fYS_IhiQQ43sRxhL',
      pinHash: 'ybTRVphKTMw5ySZI2GrztMu-gP1WxV_N7mDlQTN47VQ',
    },
  ],
};
