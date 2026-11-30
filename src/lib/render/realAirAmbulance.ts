/**
 * Air ambulance art, cut into the same nine-piece kit and drawn in the ambulance's livery.
 * A side-view helicopter facing left: a rounded white fuselage with a red waist stripe, a
 * patient door under a white cross, a raked canopy, a tapered tail boom with a red-capped
 * vertical fin, two dark skids on the road, and the naming cue — a wide motion-blurred
 * main rotor. A belly winch and a nose searchlight finish the rescue kit. Level 5 is the
 * production target: shaded, fitted, lit and picture-book finished.
 */

import { CHROME, INK, STEEL, circle, circleMask, line, rect, shape } from './realKit';

const WHITE = '#F7F9FC';
const WHITE_SHADE = '#E6EDF6';
const RED = '#E63946';
const LAMP = '#FFE066';
const AMBER = '#FFB703';
const GLASS_DARK = '#39566F';
const SKID = '#20222F';

/** Art box 760 x 380, skids on the road at 330. Front (nose) faces left. */
const HULL =
	'M76,256 Q78,230 96,214 Q116,202 140,200 L294,198 L294,176 L336,176 L336,198 L436,198 Q454,198 466,206 L650,216 Q662,217 670,212 L686,166 Q690,156 698,158 L712,164 Q720,168 720,178 L720,246 Q720,254 712,254 L650,254 Q620,254 596,262 L520,286 Q490,293 470,294 L430,296 L392,296 L390,306 Q389,312 382,312 L336,312 Q329,312 328,306 L326,296 L250,296 Q180,296 150,292 Q116,288 96,278 Q78,270 76,256 Z';

/** Front glass, raked with the nose. */
const CANOPY =
	'M101,252 Q97,240 106,226 L122,208 Q126,203 134,203 L183,203 Q190,203 190,210 L190,247 Q190,254 182,254 L112,254 Q104,254 101,252 Z';

/** Patient door on the flank, red cross at its centre. */
const DOOR =
	'M254,208 Q254,204 259,204 L321,204 Q328,204 328,211 L328,282 Q328,288 321,288 L261,288 Q254,288 254,281 Z';

/** Belly winch: a housing recessed into the keel with a pulley slung under it. */
const WINCH =
	'M336,292 L380,292 Q384,292 384,296 L384,300 L366,300 L366,304 Q366,309 358,309 Q350,309 350,304 L350,300 L332,300 L332,296 Q332,292 336,292 Z';

/** Main rotor: a wide blurred disc through the hub. */
const ROTOR_DISC = 'M30,150 A285,26 0 1 1 600,150 A285,26 0 1 1 30,150 Z';

/** Tail rotor: a small disc biting into the fin's trailing edge. */
const TAIL_ROTOR = circleMask(720, 204, 30);

/** Nose searchlight. */
const SEARCHLIGHT = circleMask(88, 254, 9);

/** One continuous skid tube; the two part masks cut it front and rear. */
const SKID_TUBE =
	'M124,317 L420,317 Q428,317 428,324 Q428,330 420,330 L124,330 Q116,330 116,324 Q116,317 124,317 Z';

/** Front mask: the tube forward of the seam, with a straight cut at x 286. */
const SKID_FRONT_SEGMENT =
	'M124,317 L286,317 L286,330 L124,330 Q116,330 116,324 Q116,317 124,317 Z';
const SKID_FRONT_STRUT = 'M176,292 L186,292 L172,317 L163,317 Z';

/** Rear mask: the tube aft of the seam, with a straight cut at x 284 (2px overlap). */
const SKID_REAR_SEGMENT =
	'M284,317 L420,317 Q428,317 428,324 Q428,330 420,330 L284,330 Z';
const SKID_REAR_STRUT = 'M390,292 L400,292 L414,317 L405,317 Z';

/** Shared hull geometry that the level-5 detailing keeps returning to. */
const HUB = { x: 315, y: 150, r: 22 };
const TAIL = { x: 720, y: 204, r: 30 };
const BELLY = 296;

/** A solid medical cross. */
function cross(
	ctx: CanvasRenderingContext2D,
	cx: number,
	cy: number,
	arm: number,
	thick: number,
	fill: string
): void {
	ctx.fillStyle = fill;
	ctx.fillRect(cx - thick / 2, cy - arm, thick, arm * 2);
	ctx.fillRect(cx - arm, cy - thick / 2, arm * 2, thick);
}

/** A four-point paint glint, sized to survive the game scale. */
function glint(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
	ctx.strokeStyle = 'rgba(255,255,255,0.94)';
	ctx.lineWidth = 2.6;
	ctx.beginPath();
	ctx.moveTo(x - size, y);
	ctx.lineTo(x + size, y);
	ctx.moveTo(x, y - size);
	ctx.lineTo(x, y + size);
	ctx.stroke();

	const d = size * 0.55;
	ctx.lineWidth = 1.6;
	ctx.beginPath();
	ctx.moveTo(x - d, y - d);
	ctx.lineTo(x + d, y + d);
	ctx.moveTo(x - d, y + d);
	ctx.lineTo(x + d, y - d);
	ctx.stroke();

	ctx.fillStyle = '#FFFFFF';
	ctx.beginPath();
	ctx.arc(x, y, 1.7, 0, Math.PI * 2);
	ctx.fill();
}

/** Motion-blur rotor disc: a soft grey band, a lit top, a damp lower edge and blade streaks. */
function rotorBlur(
	ctx: CanvasRenderingContext2D,
	cx: number,
	cy: number,
	rx: number,
	ry: number
): void {
	ctx.save();
	ctx.beginPath();
	ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);

	const blur = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
	blur.addColorStop(0, 'rgba(140,150,164,0)');
	blur.addColorStop(0.08, 'rgba(140,150,164,0.4)');
	blur.addColorStop(0.5, 'rgba(152,162,176,0.6)');
	blur.addColorStop(0.92, 'rgba(140,150,164,0.4)');
	blur.addColorStop(1, 'rgba(140,150,164,0)');
	ctx.fillStyle = blur;
	ctx.fill();

	ctx.clip();

	const tone = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
	tone.addColorStop(0, 'rgba(255,255,255,0.4)');
	tone.addColorStop(0.5, 'rgba(255,255,255,0)');
	tone.addColorStop(1, 'rgba(58,39,27,0.16)');
	ctx.fillStyle = tone;
	ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

	for (const [dy, width, alpha] of [
		[-0.3, 2.8, 0.34],
		[0.26, 2.2, 0.26]
	]) {
		ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
		ctx.lineWidth = width;
		ctx.beginPath();
		ctx.moveTo(cx - rx * 0.88, cy + ry * dy);
		ctx.quadraticCurveTo(cx, cy + ry * dy - 7, cx + rx * 0.88, cy + ry * dy);
		ctx.stroke();
	}
	ctx.restore();

	ctx.strokeStyle = 'rgba(92,100,114,0.5)';
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
	ctx.stroke();
}

/** The main-rotor hub: a steel drum, a chrome cap and four bolt heads. */
function rotorHub(ctx: CanvasRenderingContext2D, finish: boolean): void {
	const { x, y, r } = HUB;
	circle(ctx, x, y, r, STEEL, 2.6);

	const dome = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
	dome.addColorStop(0, 'rgba(255,255,255,0.32)');
	dome.addColorStop(0.5, 'rgba(255,255,255,0.02)');
	dome.addColorStop(1, 'rgba(20,26,36,0.4)');
	ctx.save();
	ctx.beginPath();
	ctx.arc(x, y, r - 1.2, 0, Math.PI * 2);
	ctx.fillStyle = dome;
	ctx.fill();
	ctx.restore();

	circle(ctx, x, y, r * 0.6, CHROME, 1.8);
	circle(ctx, x, y, r * 0.26, STEEL, 1.4);

	if (finish) {
		ctx.strokeStyle = 'rgba(255,255,255,0.8)';
		ctx.lineWidth = 1.6;
		ctx.beginPath();
		ctx.arc(x, y, r * 0.6, Math.PI * 1.05, Math.PI * 1.5);
		ctx.stroke();

		for (let i = 0; i < 4; i++) {
			const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
			const bx = x + Math.cos(a) * r * 0.42;
			const by = y + Math.sin(a) * r * 0.42;
			circle(ctx, bx, by, 1.8, CHROME, 1);
			ctx.fillStyle = 'rgba(255,255,255,0.85)';
			ctx.beginPath();
			ctx.arc(bx - 0.6, by - 0.6, 0.7, 0, Math.PI * 2);
			ctx.fill();
		}
		glint(ctx, x - r * 0.42, y - r * 0.48, 2.2);
	}
}

/** Tail rotor: a small blurred disc with a chrome hub on the fin. */
function tailRotor(ctx: CanvasRenderingContext2D, finish: boolean): void {
	const { x, y, r } = TAIL;
	rotorBlur(ctx, x, y, r, r * 0.9);

	// Two blade shadows and a steel guard hoop, so the small disc reads as a rotor.
	for (const dy of [-8, 7]) {
		ctx.strokeStyle = 'rgba(92,100,114,0.4)';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(x - 20, y + dy);
		ctx.lineTo(x + 20, y + dy);
		ctx.stroke();
	}
	ctx.strokeStyle = 'rgba(58,39,27,0.4)';
	ctx.lineWidth = 1.8;
	ctx.beginPath();
	ctx.arc(x, y, 27, 0, Math.PI * 2);
	ctx.stroke();
	ctx.strokeStyle = 'rgba(221,228,236,0.8)';
	ctx.lineWidth = 0.9;
	ctx.beginPath();
	ctx.arc(x, y, 26.2, 0, Math.PI * 2);
	ctx.stroke();

	circle(ctx, x, y, 9, STEEL, 2.2);
	circle(ctx, x, y, 4.2, CHROME, 1.4);
	if (finish) {
		ctx.strokeStyle = 'rgba(255,255,255,0.75)';
		ctx.lineWidth = 1.3;
		ctx.beginPath();
		ctx.arc(x, y, 6.6, Math.PI * 1.05, Math.PI * 1.55);
		ctx.stroke();
		glint(ctx, x - 3, y - 3, 1.6);
	}
}

/** Raked glass with a sky reflection, a wet streak and a wiper. */
function canopy(
	ctx: CanvasRenderingContext2D,
	shaded: boolean,
	fitted: boolean,
	finish: boolean
): void {
	shape(ctx, CANOPY, GLASS_DARK, 2.6);

	ctx.save();
	ctx.clip(new Path2D(CANOPY));

	if (shaded) {
		const sky = ctx.createLinearGradient(0, 204, 0, 254);
		sky.addColorStop(0, 'rgba(191,224,242,0.92)');
		sky.addColorStop(0.42, 'rgba(120,168,200,0.32)');
		sky.addColorStop(1, 'rgba(20,44,68,0.62)');
		ctx.fillStyle = sky;
		ctx.fillRect(94, 202, 98, 54);

		// A horizon line, so the glass reads as a pane, not a hole.
		ctx.strokeStyle = 'rgba(255,255,255,0.2)';
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.moveTo(96, 238);
		ctx.lineTo(190, 232);
		ctx.stroke();
	}

	const streak = ctx.createLinearGradient(104, 254, 148, 204);
	streak.addColorStop(0, 'rgba(255,255,255,0)');
	streak.addColorStop(0.46, 'rgba(255,255,255,0.42)');
	streak.addColorStop(0.62, 'rgba(255,255,255,0.08)');
	streak.addColorStop(1, 'rgba(255,255,255,0)');
	ctx.fillStyle = streak;
	ctx.fillRect(96, 204, 92, 50);

	if (fitted) {
		// Two-pane divider and the pale sill band that grounds the glass.
		ctx.fillStyle = 'rgba(214,228,238,0.28)';
		ctx.fillRect(96, 247, 96, 6);
		line(ctx, 160, 206, 160, 250, 'rgba(255,255,255,0.32)', 1.5);
		line(ctx, 161.4, 206, 161.4, 250, 'rgba(58,39,27,0.22)', 1);
	}
	ctx.restore();

	// Chrome sill and a lit frame edge.
	line(ctx, 112, 252, 180, 252, 'rgba(255,255,255,0.45)', 1.4);
	line(ctx, 110, 250.2, 178, 250.2, 'rgba(58,39,27,0.24)', 1);

	if (finish) glint(ctx, 124, 224, 2.6);
}

/** Patient door: white leaf, waist band, red cross roundel, hinges and handle. */
function patientDoor(
	ctx: CanvasRenderingContext2D,
	shaded: boolean,
	fitted: boolean,
	finish: boolean
): void {
	shape(ctx, DOOR, WHITE, 2.6);

	ctx.save();
	ctx.clip(new Path2D(DOOR));

	if (shaded) {
		const leaf = ctx.createLinearGradient(0, 200, 0, 288);
		leaf.addColorStop(0, 'rgba(255,255,255,0.5)');
		leaf.addColorStop(0.5, 'rgba(255,255,255,0.02)');
		leaf.addColorStop(1, 'rgba(58,39,27,0.14)');
		ctx.fillStyle = leaf;
		ctx.fillRect(252, 198, 78, 92);
	}

	// The red waist band runs straight across the leaf, in line with the hull.
	ctx.fillStyle = RED;
	ctx.fillRect(250, 266, 84, 17);
	line(ctx, 250, 267.4, 334, 267.4, 'rgba(255,255,255,0.34)', 1.3);
	line(ctx, 250, 281.6, 334, 281.6, 'rgba(193,18,31,0.55)', 1.2);

	// Inset panel joint and the kick plate.
	line(ctx, 259, 212, 322, 212, 'rgba(58,39,27,0.16)', 1.3);
	ctx.fillStyle = WHITE_SHADE;
	ctx.fillRect(256, 282, 66, 4);
	ctx.fillStyle = 'rgba(255,255,255,0.6)';
	ctx.fillRect(256, 282, 66, 1.2);
	ctx.restore();

	// Cross roundel, in line with the ambulance's livery.
	circle(ctx, 290, 236, 17, RED, 2.4);
	ctx.strokeStyle = 'rgba(255,255,255,0.42)';
	ctx.lineWidth = 1.4;
	ctx.beginPath();
	ctx.arc(290, 236, 13.4, 0, Math.PI * 2);
	ctx.stroke();
	cross(ctx, 290, 236, 11, 8, WHITE);

	if (shaded) {
		// Dome of light across the roundel's upper left.
		ctx.save();
		ctx.beginPath();
		ctx.arc(290, 236, 17, 0, Math.PI * 2);
		ctx.clip();
		const dome = ctx.createLinearGradient(276, 220, 304, 252);
		dome.addColorStop(0, 'rgba(255,255,255,0.22)');
		dome.addColorStop(0.52, 'rgba(255,255,255,0.02)');
		dome.addColorStop(1, 'rgba(58,39,27,0.16)');
		ctx.fillStyle = dome;
		ctx.fillRect(272, 218, 36, 36);
		ctx.restore();
	}

	if (fitted) {
		// Hinges on the trailing stile and a pull handle.
		for (const hy of [216, 258]) {
			rect(ctx, 320, hy, 7, 12, STEEL, 1.5, 1.3);
		}
		rect(ctx, 312, 246, 8, 20, CHROME, 3, 1.8);
		line(ctx, 316, 250, 316, 262, 'rgba(58,39,27,0.3)', 1.1);
	}

	if (finish) {
		ctx.save();
		ctx.beginPath();
		ctx.rect(256, 206, 68, 58);
		ctx.clip();
		const gloss = ctx.createLinearGradient(256, 268, 324, 202);
		gloss.addColorStop(0, 'rgba(255,255,255,0)');
		gloss.addColorStop(0.46, 'rgba(255,255,255,0.16)');
		gloss.addColorStop(0.62, 'rgba(255,255,255,0.04)');
		gloss.addColorStop(1, 'rgba(255,255,255,0)');
		ctx.fillStyle = gloss;
		ctx.fillRect(256, 206, 68, 58);
		ctx.restore();
		glint(ctx, 318, 236, 2.2);
	}
}

/** Belly winch: recessed housing, chrome pulley and a hook line. */
function bellyWinch(
	ctx: CanvasRenderingContext2D,
	shaded: boolean,
	fitted: boolean,
	finish: boolean
): void {
	shape(ctx, WINCH, STEEL, 2.4);

	ctx.save();
	ctx.clip(new Path2D(WINCH));

	if (shaded) {
		const housing = ctx.createLinearGradient(0, 290, 0, 316);
		housing.addColorStop(0, 'rgba(255,255,255,0.28)');
		housing.addColorStop(0.5, 'rgba(255,255,255,0.02)');
		housing.addColorStop(1, 'rgba(10,14,20,0.4)');
		ctx.fillStyle = housing;
		ctx.fillRect(330, 290, 56, 22);
	}

	// Recessed panel lines on the housing.
	line(ctx, 338, 294, 378, 294, 'rgba(58,39,27,0.3)', 1.1);
	line(ctx, 336, 297.4, 348, 297.4, 'rgba(255,255,255,0.18)', 1);
	line(ctx, 368, 297.4, 382, 297.4, 'rgba(255,255,255,0.18)', 1);
	ctx.restore();

	// The pulley hangs on the arm, above the skid tube.
	circle(ctx, 358, 303, 6, CHROME, 2);
	circle(ctx, 358, 303, 2.1, STEEL, 1.2);
	line(ctx, 358, 296, 358, 298, 'rgba(58,39,27,0.4)', 1.5);

	if (fitted) {
		circle(ctx, 338, 294, 1.5, CHROME, 0.9);
		circle(ctx, 378, 294, 1.5, CHROME, 0.9);
		// The hook cable, stopped clear of the pulley.
		line(ctx, 358, 308, 358, 309.4, INK, 1.3);
	}

	if (finish) {
		ctx.strokeStyle = 'rgba(255,255,255,0.7)';
		ctx.lineWidth = 1.1;
		ctx.beginPath();
		ctx.arc(358, 303, 4.8, Math.PI * 1.05, Math.PI * 1.55);
		ctx.stroke();
		glint(ctx, 340, 295, 1.5);
	}
}

/** Nose searchlight: steel housing, yellow lens and a hatched rim. */
function searchlight(
	ctx: CanvasRenderingContext2D,
	lit: boolean,
	fitted: boolean,
	finish: boolean
): void {
	circle(ctx, 88, 254, 9, STEEL, 2.4);
	circle(ctx, 88, 254, 6, LAMP, 1.6);
	circle(ctx, 88, 254, 2.8, '#FFF7CF', 1.2);

	if (fitted) {
		ctx.strokeStyle = 'rgba(58,39,27,0.35)';
		ctx.lineWidth = 1.1;
		for (let i = 0; i < 3; i++) {
			const a = Math.PI * (1.08 + i * 0.12);
			ctx.beginPath();
			ctx.moveTo(88 + Math.cos(a) * 6.4, 254 + Math.sin(a) * 6.4);
			ctx.lineTo(88 + Math.cos(a) * 8.2, 254 + Math.sin(a) * 8.2);
			ctx.stroke();
		}
	}

	if (lit) {
		ctx.save();
		const glow = ctx.createRadialGradient(88, 254, 1, 88, 254, 24);
		glow.addColorStop(0, 'rgba(255,240,150,0.7)');
		glow.addColorStop(1, 'rgba(255,240,150,0)');
		ctx.fillStyle = glow;
		ctx.globalAlpha = 0.8;
		ctx.beginPath();
		ctx.arc(88, 254, 24, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	}

	if (finish) glint(ctx, 84.5, 250.5, 1.7);
}

/** A skid half: near-black tube and strut with a lit crown and a chrome joint. */
function skid(ctx: CanvasRenderingContext2D, finish: boolean): void {
	// The tube is drawn once and both halves sample it, so the finished skid is continuous.
	shape(ctx, SKID_TUBE, SKID, 2.6);
	shape(ctx, SKID_FRONT_STRUT, SKID, 2.6);
	shape(ctx, SKID_REAR_STRUT, SKID, 2.6);

	// Opaque skid trim: the two tiles sample the same tube and overlap at the seam, so a
	// translucent line would be laid down twice and show as a 2px bright band there.
	line(ctx, 122, 318.4, 422, 318.4, '#6D6E77', 1.6);
	line(ctx, 124, 328.8, 420, 328.8, '#181A24', 1.2);

	if (finish) {
		line(ctx, 126, 320.4, 416, 320.4, '#444550', 1.2);
		glint(ctx, 124.4, 322, 1.5);
	}
}

/** Panel seams, rivets and the mast collar, all laid inside the hull clip. */
function panelWork(ctx: CanvasRenderingContext2D, fitted: boolean): void {
	// Nose-to-cabin joint and the cabin-to-boom joint.
	line(ctx, 216, 203, 212, 291, 'rgba(58,39,27,0.15)', 1.6);
	line(ctx, 217.6, 203, 213.6, 291, 'rgba(255,255,255,0.5)', 1.2);
	line(ctx, 366, 202, 366, 290, 'rgba(58,39,27,0.13)', 1.5);
	line(ctx, 367.6, 202, 367.6, 290, 'rgba(255,255,255,0.42)', 1.1);

	// Boom bay seams, stepping with the taper.
	for (const seamX of [536, 596, 656]) {
		const top = 206 + ((seamX - 466) / 184) * 10;
		line(ctx, seamX, top + 6, seamX, top + 32, 'rgba(58,39,27,0.12)', 1.3);
		line(ctx, seamX + 1.4, top + 6, seamX + 1.4, top + 32, 'rgba(255,255,255,0.4)', 1);
	}

	// Rotor mast shaft and its roof collar.
	rect(ctx, 306, 176, 18, 12, STEEL, 1.5, 1.4);
	line(ctx, 310, 177.4, 310, 186, 'rgba(255,255,255,0.3)', 1);
	rect(ctx, 292, 188, 46, 7, STEEL, 2, 1.6);
	line(ctx, 296, 189.4, 334, 189.4, 'rgba(255,255,255,0.24)', 1);

	if (fitted) {
		// Boom rivets and the nose belly seam.
		ctx.fillStyle = CHROME;
		ctx.globalAlpha = 0.72;
		for (let rivetX = 486; rivetX <= 676; rivetX += 22) {
			const top = 206 + ((rivetX - 466) / 184) * 10;
			ctx.beginPath();
			ctx.arc(rivetX, top + 5, 1.3, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.globalAlpha = 1;
		line(ctx, 96, 286, 180, 290, 'rgba(58,39,27,0.2)', 1.5);
		line(ctx, 98, 284, 180, 288, 'rgba(255,255,255,0.3)', 1.1);

		// Roof hatch above the cabin.
		rect(ctx, 226, 192, 44, 5, WHITE_SHADE, 1.5, 1.4);
	}
}

/** Livery: the waist band, the boom band with its lettering, the roof rail and the fin cap. */
function livery(ctx: CanvasRenderingContext2D): void {
	// Fuselage waist band.
	ctx.fillStyle = RED;
	ctx.fillRect(70, 266, 404, 17);
	line(ctx, 72, 267.4, 472, 267.4, 'rgba(255,255,255,0.34)', 1.4);
	line(ctx, 72, 281.6, 472, 281.6, 'rgba(193,18,31,0.55)', 1.4);

	// Band continuing along the boom.
	ctx.fillStyle = RED;
	ctx.fillRect(462, 230, 250, 14);
	line(ctx, 464, 231.4, 710, 231.4, 'rgba(255,255,255,0.3)', 1.2);
	line(ctx, 464, 242.6, 710, 242.6, 'rgba(193,18,31,0.5)', 1.2);

	// Roof rail.
	ctx.fillStyle = RED;
	ctx.fillRect(142, 199, 296, 4);
	line(ctx, 144, 200.4, 436, 200.4, 'rgba(255,255,255,0.32)', 1);

	// Red fin cap above the tail rotor.
	ctx.fillStyle = RED;
	ctx.fillRect(650, 152, 76, 24);
	line(ctx, 660, 153.4, 714, 153.4, 'rgba(255,255,255,0.3)', 1.1);

	// White lettering rides the boom band.
	ctx.fillStyle = WHITE;
	ctx.font = '700 10px ui-rounded, system-ui, sans-serif';
	ctx.textAlign = 'left';
	ctx.textBaseline = 'alphabetic';
	ctx.fillText('AIR AMBULANCE', 500, 241);
}

/** Level-5 paint grain, clipped to the hull shell. */
function paintGrain(ctx: CanvasRenderingContext2D): void {
	ctx.save();
	ctx.clip(new Path2D(HULL));

	const wash = ctx.createLinearGradient(76, 156, 720, 296);
	wash.addColorStop(0, 'rgba(255,255,255,0.12)');
	wash.addColorStop(0.48, 'rgba(255,255,255,0)');
	wash.addColorStop(1, 'rgba(58,39,27,0.08)');
	ctx.fillStyle = wash;
	ctx.fillRect(74, 150, 648, 162);

	let seed = 59;
	const rand = () => {
		seed = (seed * 9301 + 49297) % 233280;
		return seed / 233280;
	};

	ctx.fillStyle = INK;
	for (let i = 0; i < 380; i++) {
		const px = 80 + rand() * 634;
		const py = 156 + rand() * 154;
		ctx.globalAlpha = 0.07 + rand() * 0.05;
		ctx.fillRect(px, py, 1.3 + rand(), 1.3 + rand());
	}
	ctx.fillStyle = '#FFFFFF';
	for (let i = 0; i < 150; i++) {
		const px = 80 + rand() * 634;
		const py = 156 + rand() * 110;
		ctx.globalAlpha = 0.2 + rand() * 0.1;
		ctx.fillRect(px, py, 1 + rand() * 0.9, 1 + rand() * 0.9);
	}

	// Long brush strokes across the flank, the boom and the nose.
	ctx.globalAlpha = 0.09;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 1.5;
	for (const [sx, sy, ex, ey] of [
		[104, 232, 198, 230],
		[228, 218, 350, 216],
		[378, 236, 448, 234],
		[500, 222, 640, 224],
		[150, 280, 240, 278]
	]) {
		ctx.beginPath();
		ctx.moveTo(sx, sy);
		ctx.quadraticCurveTo((sx + ex) / 2, sy - 2, ex, ey);
		ctx.stroke();
	}

	ctx.globalAlpha = 0.14;
	ctx.strokeStyle = WHITE;
	ctx.lineWidth = 1;
	for (const [sx, sy, ex, ey] of [
		[96, 244, 140, 243],
		[236, 264, 300, 263],
		[388, 210, 432, 209],
		[548, 248, 600, 247],
		[664, 236, 700, 236]
	]) {
		ctx.beginPath();
		ctx.moveTo(sx, sy);
		ctx.lineTo(ex, ey);
		ctx.stroke();
	}
	ctx.restore();
}

/** Level-5 sheen: a roof roll, a flank gloss and a damp streak down the boom. */
function panelSheen(ctx: CanvasRenderingContext2D): void {
	ctx.save();
	ctx.clip(new Path2D(HULL));

	const roof = ctx.createLinearGradient(0, 198, 0, 232);
	roof.addColorStop(0, 'rgba(255,255,255,0.5)');
	roof.addColorStop(0.55, 'rgba(255,255,255,0.12)');
	roof.addColorStop(1, 'rgba(255,255,255,0)');
	ctx.fillStyle = roof;
	ctx.fillRect(140, 198, 296, 34);

	const flank = ctx.createLinearGradient(130, 286, 330, 204);
	flank.addColorStop(0, 'rgba(255,255,255,0)');
	flank.addColorStop(0.4, 'rgba(255,255,255,0.18)');
	flank.addColorStop(0.58, 'rgba(255,255,255,0.03)');
	flank.addColorStop(1, 'rgba(255,255,255,0)');
	ctx.fillStyle = flank;
	ctx.fillRect(130, 204, 220, 84);

	const boom = ctx.createLinearGradient(500, 214, 680, 254);
	boom.addColorStop(0, 'rgba(255,255,255,0)');
	boom.addColorStop(0.42, 'rgba(255,255,255,0.2)');
	boom.addColorStop(0.6, 'rgba(255,255,255,0.03)');
	boom.addColorStop(1, 'rgba(255,255,255,0)');
	ctx.fillStyle = boom;
	ctx.fillRect(480, 210, 220, 46);

	// Bright paint lines that survive the game scale.
	ctx.strokeStyle = '#FFFFFF';
	ctx.lineWidth = 2.6;
	for (const [sx, sy, ex, ey] of [
		[150, 202, 286, 201],
		[344, 202, 430, 202],
		[500, 214, 640, 218],
		[90, 236, 150, 234]
	]) {
		ctx.globalAlpha = 0.26;
		ctx.beginPath();
		ctx.moveTo(sx, sy);
		ctx.lineTo(ex, ey);
		ctx.stroke();
	}
	ctx.restore();
}

/** Level-5 finishing marks: lamp pips, panel screws and stone chips. */
function finishingMarks(ctx: CanvasRenderingContext2D): void {
	ctx.fillStyle = '#FFFDF2';
	for (const [pipX, pipY, pipR] of [
		[116, 218, 1.5],
		[202, 210, 1.1],
		[404, 208, 1.2]
	]) {
		ctx.beginPath();
		ctx.arc(pipX, pipY, pipR, 0, Math.PI * 2);
		ctx.fill();
	}

	// A small red side marker on the boom band.
	rect(ctx, 676, 233, 12, 6, AMBER, 1.5, 1.2);

	// Stone chips low on the nose and belly.
	ctx.save();
	ctx.globalAlpha = 0.4;
	ctx.fillStyle = WHITE;
	for (const [chipX, chipY, chipR] of [
		[102, 288, 1.2],
		[188, 294, 1.1],
		[322, 292, 1.2],
		[452, 290, 1]
	]) {
		ctx.beginPath();
		ctx.arc(chipX, chipY, chipR, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();

	// Chrome pips on the canopy sill and the belly winch.
	line(ctx, 108, 254.4, 182, 254.4, 'rgba(58,39,27,0.2)', 1);
}

export function drawRealAirAmbulanceLevel(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	scale: number,
	level: number
): void {
	const shaded = level >= 2;
	const fitted = level >= 3;
	const lit = level >= 4;
	const finish = level >= 5;

	ctx.save();
	ctx.translate(x, y);
	ctx.scale(scale, scale);
	ctx.lineJoin = 'round';
	ctx.lineCap = 'round';

	if (lit) {
		ctx.save();
		ctx.globalAlpha = 0.16;
		ctx.fillStyle = INK;
		ctx.beginPath();
		ctx.ellipse(390, 334, 312, 9, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	}

	// White fuselage, tail boom and fin in one silhouette.
	shape(ctx, HULL, WHITE);

	ctx.save();
	ctx.clip(new Path2D(HULL));

	// Body paint: bright roof, cool mid and a red-tinted keel.
	if (shaded) {
		const paint = ctx.createLinearGradient(0, 152, 0, BELLY);
		paint.addColorStop(0, 'rgba(255,255,255,0.55)');
		paint.addColorStop(0.16, 'rgba(255,255,255,0.08)');
		paint.addColorStop(0.66, 'rgba(47,92,119,0.03)');
		paint.addColorStop(1, 'rgba(193,18,31,0.12)');
		ctx.fillStyle = paint;
		ctx.fillRect(70, 150, 656, 148);

		const keel = ctx.createLinearGradient(0, 274, 0, BELLY);
		keel.addColorStop(0, 'rgba(58,39,27,0)');
		keel.addColorStop(1, 'rgba(58,39,27,0.16)');
		ctx.fillStyle = keel;
		ctx.fillRect(76, 274, 396, 22);

		const boomShade = ctx.createLinearGradient(0, 216, 0, 254);
		boomShade.addColorStop(0, 'rgba(255,255,255,0.14)');
		boomShade.addColorStop(1, 'rgba(58,39,27,0.12)');
		ctx.fillStyle = boomShade;
		ctx.fillRect(466, 216, 254, 38);

		// A soft cheek shade rolling off the canopy frame.
		const cheek = ctx.createLinearGradient(190, 210, 240, 290);
		cheek.addColorStop(0, 'rgba(58,39,27,0)');
		cheek.addColorStop(1, 'rgba(58,39,27,0.1)');
		ctx.fillStyle = cheek;
		ctx.fillRect(190, 204, 80, 88);
	}

	panelWork(ctx, fitted);
	livery(ctx);

	// Livery sheen on the bands.
	if (shaded) {
		const band = ctx.createLinearGradient(70, 284, 470, 264);
		band.addColorStop(0, 'rgba(255,255,255,0)');
		band.addColorStop(0.3, 'rgba(255,255,255,0.12)');
		band.addColorStop(0.5, 'rgba(255,255,255,0.24)');
		band.addColorStop(0.7, 'rgba(255,255,255,0.03)');
		band.addColorStop(1, 'rgba(255,255,255,0)');
		ctx.fillStyle = band;
		ctx.fillRect(70, 266, 404, 17);
	}

	ctx.restore();

	// Re-stroke the silhouette over the opaque fills.
	ctx.strokeStyle = INK;
	ctx.lineWidth = 3;
	ctx.stroke(new Path2D(HULL));

	// Flight surfaces and fittings, each already sized to its own mask.
	skid(ctx, finish);

	canopy(ctx, shaded, fitted, finish);
	patientDoor(ctx, shaded, fitted, finish);
	bellyWinch(ctx, shaded, fitted, finish);
	tailRotor(ctx, finish);

	// The naming cue sits above everything on the roof.
	rotorBlur(ctx, HUB.x, HUB.y, 285, 26);
	rotorHub(ctx, finish);

	searchlight(ctx, lit, fitted, finish);

	if (lit) {
		// Red and white navigation lamps: fin cap and mast shoulders.
		circle(ctx, 700, 160, 2.6, RED, 1.2);
		circle(ctx, 296, 194, 2, WHITE, 1);
		circle(ctx, 334, 194, 2, WHITE, 1);

		// Rim light: roof line, fin leading edge and the skid crowns.
		ctx.strokeStyle = 'rgba(255,255,255,0.55)';
		ctx.lineWidth = 2.4;
		ctx.beginPath();
		ctx.moveTo(146, 199.4);
		ctx.lineTo(290, 198.4);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(686, 166);
		ctx.lineTo(710, 165);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(472, 296.6);
		ctx.lineTo(300, 296.6);
		ctx.stroke();
	}

	if (finish) {
		paintGrain(ctx);
		panelSheen(ctx);

		// Paint glints, placed clear of the glass, cross and panel joints.
		glint(ctx, 224, 216, 3.2);
		glint(ctx, 340, 188, 2.6);
		glint(ctx, 408, 218, 3.4);
		glint(ctx, 470, 250, 2.8);
		glint(ctx, 552, 224, 2.6);
		glint(ctx, 636, 238, 2.4);
		glint(ctx, 154, 270, 2.6);
		glint(ctx, 302, 276, 2.2);
		glint(ctx, 700, 150, 2);
		glint(ctx, 232, 296, 2);
		glint(ctx, 592, 246, 2.1);
		glint(ctx, 206, 230, 2.4);

		finishingMarks(ctx);
	}

	ctx.restore();
}

export function drawRealAirAmbulance(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	scale: number
): void {
	drawRealAirAmbulanceLevel(ctx, x, y, scale, 5);
}
