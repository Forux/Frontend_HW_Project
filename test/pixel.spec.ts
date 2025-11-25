import { test, expect } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const VIEWPORT = { width: 916, height: 1386 };
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOCK1_DIR = path.resolve(__dirname, './images/Mock_1');
const MOCK2_DIR = path.resolve(__dirname, './images/Mock_2');

test.use({ viewport: VIEWPORT });

function compareWithBaseline(buffer: Buffer, dir: string, tag: string): void {
  mkdirSync(dir, { recursive: true });
  const baselinePath = path.join(dir, 'baseline.png');
  const currentPath = path.join(dir, 'current.png');
  const diffPath = path.join(dir, 'diff.png');

  writeFileSync(currentPath, buffer);

  const baseline = PNG.sync.read(readFileSync(baselinePath));
  const current = PNG.sync.read(buffer);

  expect(current.width, `width mismatch for ${tag}`).toBe(baseline.width);
  expect(current.height, `height mismatch for ${tag}`).toBe(baseline.height);

  const diff = new PNG({ width: baseline.width, height: baseline.height });
  const diffPixels = pixelmatch(
    baseline.data,
    current.data,
    diff.data,
    baseline.width,
    baseline.height,
    { threshold: 0.01 }
  );

  writeFileSync(diffPath, PNG.sync.write(diff));
  expect(diffPixels, `pixel diff for ${tag}, see ${diffPath}`).toBe(0);
}

test('pixel-perfect mock 1 (welcome)', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(500);
  const screenshot = await page.screenshot({ fullPage: false });
  compareWithBaseline(screenshot, MOCK1_DIR, 'mock1');
});

test('pixel-perfect mock 2 (after PIN 1111)', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(300);
  await page.locator('button[aria-label="Enter PIN"]').click();
  await page.keyboard.type('1111');
  await page.locator('button[aria-label="OK"]').click();
  await page.waitForTimeout(600);
  const screenshot = await page.screenshot({ fullPage: false });
  compareWithBaseline(screenshot, MOCK2_DIR, 'mock2');
});
