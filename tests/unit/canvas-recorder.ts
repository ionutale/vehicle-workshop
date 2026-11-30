import { vi } from 'vitest';

/** A captured `rect(x, y, w, h)`, so tests can pin a clip band's geometry. */
export interface RecordedRect {
	x: number;
	y: number;
	w: number;
	h: number;
}

/** A CanvasRenderingContext2D that records every method call, for render tests. */
export function recorder(): {
	ctx: CanvasRenderingContext2D;
	calls: string[];
	rects: RecordedRect[];
} {
	const calls: string[] = [];
	const rects: RecordedRect[] = [];
	const record = (name: string) => () => calls.push(name);
	const ctx = {
		save: record('save'),
		restore: record('restore'),
		translate: record('translate'),
		scale: record('scale'),
		rotate: record('rotate'),
		setTransform: record('setTransform'),
		clip: record('clip'),
		fill: record('fill'),
		stroke: record('stroke'),
		beginPath: record('beginPath'),
		closePath: record('closePath'),
		moveTo: record('moveTo'),
		lineTo: record('lineTo'),
		quadraticCurveTo: record('quadraticCurveTo'),
		bezierCurveTo: record('bezierCurveTo'),
		arc: record('arc'),
		arcTo: record('arcTo'),
		ellipse: record('ellipse'),
		rect: (x: number, y: number, w: number, h: number) => {
			calls.push('rect');
			rects.push({ x, y, w, h });
		},
		fillRect: record('fillRect'),
		strokeRect: record('strokeRect'),
		setLineDash: record('setLineDash'),
		globalAlpha: 1,
		lineWidth: 1,
		strokeStyle: '',
		fillStyle: ''
	};
	return { ctx: ctx as unknown as CanvasRenderingContext2D, calls, rects };
}

/** jsdom has no Path2D; the renderer only needs construction to succeed. */
export function stubPath(): void {
	vi.stubGlobal(
		'Path2D',
		class {
			constructor(public d: string) {}
		}
	);
}
