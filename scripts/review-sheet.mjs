#!/usr/bin/env node
/**
 * Render an assembly review sheet: one row per vehicle, levels 0-3 side by side.
 *
 * Usage:
 *   node scripts/review-sheet.mjs taxi van [--out specs/review.png]
 *
 * Shows exactly the pieces a child gets at each level, in slot order, with the piece
 * names, so a mask seam or an empty window is obvious before it ships.
 *
 * Requires the dev server on 127.0.0.1:5182 (override with VW_URL).
 */

import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const outIndex = args.indexOf('--out');
const out = outIndex >= 0 ? args[outIndex + 1] : null;
const ids = args.filter((value, index) => !value.startsWith('--') && index !== outIndex + 1);

if (ids.length === 0) {
	console.error('usage: node scripts/review-sheet.mjs <vehicle-id> [<vehicle-id> ...] [--out file]');
	process.exit(1);
}

const url = process.env.VW_URL ?? 'http://127.0.0.1:5182';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto(`${url}/?test=1`, { waitUntil: 'networkidle' });

const dataUrl = await page.evaluate(
	async (ids) => {
		const { PARTS, partName } = await import('/src/lib/game/parts.ts');
		const { drawPart } = await import('/src/lib/render/vehicle.ts');
		const { getVehicle } = await import('/src/lib/game/vehicles.ts');
		const { vehicleAtLevel } = await import('/src/lib/game/difficulty.ts');

		const cellW = 660;
		const cellH = 330;
		const rowH = cellH * 2 + 40;
		const canvas = document.createElement('canvas');
		canvas.width = cellW * 2;
		canvas.height = rowH * ids.length;
		const ctx = canvas.getContext('2d');
		ctx.fillStyle = '#F1E3CD';
		ctx.fillRect(0, 0, canvas.width, canvas.height);

		ids.forEach((id, index) => {
			const vehicle = getVehicle(id);
			for (let level = 0; level <= 3; level++) {
				const view = vehicleAtLevel(vehicle, level);
				const col = level % 2;
				const row = Math.floor(level / 2);
				const x0 = col * cellW;
				const y0 = index * rowH + row * (cellH + 20);

				ctx.save();
				ctx.translate(x0, y0);
				// Pink, not sky blue: a missing pane must not blend into the cell background.
				ctx.fillStyle = '#F6C7D2';
				ctx.fillRect(0, 0, cellW, cellH);
				ctx.strokeStyle = 'rgba(58,39,27,0.2)';
				ctx.strokeRect(0, 0, cellW, cellH);

				const scale = Math.min(
					(cellW - 40) / vehicle.width,
					(cellH - 60) / vehicle.height
				);
				ctx.translate(20, 30);
				ctx.scale(scale, scale);
				for (const slot of view.slots) {
					drawPart(ctx, PARTS[slot.part], { x: slot.x, y: slot.y }, 1, {
						flip: slot.flip
					});
				}
				ctx.restore();

				ctx.fillStyle = '#3A271B';
				ctx.font = '700 13px ui-rounded, system-ui, sans-serif';
				ctx.fillText(
					`${id} - level ${level}: ${view.slots.length} - ${view.slots
						.map((slot) => partName(slot.part))
						.join(', ')}`,
					x0 + 12,
					y0 + 17
				);
			}
		});

		return canvas.toDataURL('image/png');
	},
	ids
);

const target = out ?? `specs/review-${ids.join('-')}.png`;
writeFileSync(target, Buffer.from(dataUrl.split(',')[1], 'base64'));
console.log(JSON.stringify({ ok: true, out: target, vehicles: ids, errors }));
await browser.close();
