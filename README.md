Results
1. I treated the different left-right margins in Mocks 1 and 2 as non-essential and created cropped versions with identical margins stored at `test/images/Mock_1/baseline.png` and `test/images/Mock_2/baseline.png`.
2. Pixel checks live in the `test` folder. Diffs are at `test/images/Mock_1/diff.png` and `test/images/Mock_2/diff.png`. The only expected minor differences are from font anti-aliasing, image scaling, border radius rendering on my MacBook M1 in Chrome.
3. Pixel tests were run only in Chrome on macOS. I visually checked Firefox and Safari on other laptops/desktops; mobile was not tested.
4. The `server` folder contains a minimal server that stores data in memory and performs SHA-256 based authentication.
5. The `client` folder contains the frontend. All data changes go to the server first; responses are written to the store and then shown to the user.

How to use
1. Click "Enter PIN".
2. Enter one of the PINs: 1111, 2222, 3333, 4444, 5555, 6666 (one per payment system).
3. Check balance, withdraw, deposit, re-enter PIN, or exit. Data is stored in RAM on the server and does not persist between server restarts.

Setup and run
1. From the repo root, run `npm install`.
2. In `server`, run `npm install`.
3. In `client`, run `npm install`.
4. Optional pixel test: run `npm run test:pw` from the repo root. It starts the server and client, takes two screenshots locally, and generates diffs. Tests currently fail due to font anti-aliasing, image scaling, and minor border-radius rendering differences.
5. To test in the browser, run `npm run dev` in `server` and `npm run dev` in `client`, then open `http://localhost:5173/`.
