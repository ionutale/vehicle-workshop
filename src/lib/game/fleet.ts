import type { Role } from './parts';
import type { Slot, Vehicle } from './vehicles';

/**
 * The wider fleet: farm, haulage, public transport and works machines. Kept apart from the
 * original six so `vehicles.ts` stays readable; same slot/part model, same rules.
 */

const pal = (shell: string, trim: string): Record<Role, string> => ({
	shell,
	trim,
	glass: '#CFEFFF',
	rubber: '#2B2D42',
	lamp: '#FFE066'
});


function slab(width: number, groundY: number, height = 140): string {
	const left = 30;
	const right = width - 30;
	const top = groundY - height;
	const r = 22;
	return `M${left + r},${top} L${right - r},${top} Q${right},${top} ${right},${top + r} L${right},${groundY} L${left},${groundY} L${left},${top + r} Q${left},${top} ${left + r},${top} Z`;
}

export const FLEET: Vehicle[] = [
	// ── Farm and land ────────────────────────────────────────────────────────────────
	{
		id: 'combine-harvester',
		name: 'Combine harvester',
		width: 900,
		height: 315,
		groundY: 281,
		palette: pal('#F9C74F', '#2B2D42'),
		
		chassisPath: slab(900, 281, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCombineHarvesterBody', x: 521, y: 160, z: 0 },
			{ id: 'windscreen', part: 'realCombineHarvesterWindscreen', x: 279, y: 156, z: 1 },
			{ id: 'header', part: 'realCombineHarvesterHeader', x: 77, y: 220.5, z: 1, cue: true },
			{ id: 'door', part: 'realCombineHarvesterDoor', x: 314, y: 214, z: 2 },
			{ id: 'front-bumper', part: 'realCombineHarvesterFeederhouse', x: 196, y: 224, z: 3 },
			{ id: 'rear-bumper', part: 'realCombineHarvesterChopper', x: 860, y: 235, z: 3 },
			{ id: 'front-lights', part: 'realCombineHarvesterFrontLights', x: 250, y: 174, z: 4 },
			{ id: 'wheel-l', part: 'realCombineHarvesterWheelFront', x: 180, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realCombineHarvesterWheelRear', x: 720, y: 236, z: 4, flip: true }
		]
	},
	{
		id: 'crop-sprayer',
		name: 'Crop sprayer',
		width: 800,
		height: 306,
		groundY: 274,
		palette: pal('#90BE6D', '#F9C74F'),
		
		chassisPath: slab(800, 274, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCropSprayerBody', x: 353, y: 126, z: 0 },
			{ id: 'windscreen', part: 'realCropSprayerWindscreen', x: 216, y: 96, z: 1 },
			{ id: 'spray-boom', part: 'realCropSprayerBoom', x: 560, y: 183, z: 1, cue: true },
			{ id: 'door', part: 'realCropSprayerDoor', x: 285, y: 162, z: 2 },
			{ id: 'front-bumper', part: 'realCropSprayerFrontWeight', x: 29, y: 187, z: 3 },
			{ id: 'rear-bumper', part: 'realCropSprayerRearBumper', x: 666, y: 206, z: 3 },
			{ id: 'front-lights', part: 'realCropSprayerFrontLights', x: 52, y: 178, z: 4 },
			{ id: 'wheel-l', part: 'realCropSprayerWheelFront', x: 160, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realCropSprayerWheelRear', x: 620, y: 236, z: 4, flip: true }
		]
	},
	{
		id: 'hay-baler',
		name: 'Hay baler',
		width: 720,
		height: 300,
		groundY: 268,
		palette: pal('#E9C46A', '#2A9D8F'),
		
		chassisPath: slab(720, 268, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realHayBalerBody', x: 367, y: 182, z: 0 },
			{ id: 'windscreen', part: 'realHayBalerPickup', x: 92, y: 226, z: 1 },
			{ id: 'round-bale', part: 'realHayBalerBale', x: 602, y: 160, z: 1, cue: true },
			{ id: 'door', part: 'realHayBalerChute', x: 474, y: 224, z: 2 },
			{ id: 'front-bumper', part: 'realHayBalerCradle', x: 592, y: 197, z: 3 },
			{ id: 'rear-bumper', part: 'realHayBalerDrawbar', x: 37, y: 226, z: 3 },
			{ id: 'front-lights', part: 'realHayBalerTailLights', x: 657, y: 201, z: 4 },
			{ id: 'wheel-l', part: 'realHayBalerWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realHayBalerWheelRear', x: 540, y: 236, z: 4, flip: true }
		]
	},
	{
		id: 'telehandler',
		name: 'Telehandler',
		width: 760,
		height: 310,
		groundY: 276,
		palette: pal('#F4A261', '#264653'),
		
		chassisPath: slab(760, 276, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realTelehandlerBody', x: 362, y: 178, z: 0 },
			{ id: 'windscreen', part: 'realTelehandlerWindows', x: 224, y: 175, z: 1 },
			{ id: 'door', part: 'realTelehandlerDoor', x: 244, y: 224, z: 2 },
			{ id: 'pallet-forks', part: 'realTelehandlerPalletForks', x: 64, y: 232, z: 3, cue: true },
			{ id: 'front-outrigger', part: 'realTelehandlerFrontOutrigger', x: 208, y: 255, z: 3 },
			{ id: 'rear-outrigger', part: 'realTelehandlerRearOutrigger', x: 658, y: 255, z: 3 },
			{ id: 'front-lights', part: 'realTelehandlerFrontLights', x: 93, y: 137, z: 4 },
			{ id: 'wheel-l', part: 'realTelehandlerWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realTelehandlerWheelRear', x: 560, y: 236, z: 4 }
		]
	},
	{
		id: 'skid-steer',
		name: 'Skid-steer loader',
		width: 620,
		height: 300,
		groundY: 264,
		palette: pal('#F9C74F', '#2B2D42'),
		
		chassisPath: slab(620, 264, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realSkidSteerBody', x: 318, y: 156, z: 0 },
			{ id: 'windscreen', part: 'realSkidSteerWindows', x: 277, y: 124, z: 1 },
			{ id: 'canopy', part: 'realSkidSteerCanopy', x: 323, y: 87, z: 2 },
			{ id: 'lift-arm', part: 'realSkidSteerArm', x: 290, y: 173.5, z: 3 },
			{ id: 'exhaust', part: 'realSkidSteerExhaust', x: 506, y: 119, z: 3 },
			{ id: 'bucket', part: 'realSkidSteerBucket', x: 73.5, y: 209.5, z: 3, cue: true },
			{ id: 'tail-lights', part: 'realSkidSteerTailLights', x: 511, y: 240, z: 4 },
			{ id: 'wheel-l', part: 'realSkidSteerWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realSkidSteerWheelRear', x: 450, y: 236, z: 4 }
		]
	},
	{
		id: 'backhoe-loader',
		name: 'Backhoe loader',
		width: 760,
		height: 310,
		groundY: 272,
		palette: pal('#F4A261', '#2B2D42'),
		
		chassisPath: slab(760, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realBackhoeLoaderBody', x: 341, y: 163, z: 0 },
			{ id: 'backhoe', part: 'realBackhoeLoaderBackhoe', x: 698, y: 188, z: 2, cue: true },
			{ id: 'windscreen', part: 'realBackhoeLoaderWindows', x: 488, y: 148, z: 1 },
			{ id: 'door', part: 'realBackhoeLoaderDoor', x: 512, y: 228, z: 2 },
			{ id: 'front-bumper', part: 'realBackhoeLoaderFrontBumper', x: 226, y: 260, z: 3 },
			{ id: 'rear-bumper', part: 'realBackhoeLoaderRearBumper', x: 651, y: 260, z: 3 },
			{ id: 'front-lights', part: 'realBackhoeLoaderFrontLights', x: 229, y: 212, z: 4 },
			{ id: 'wheel-l', part: 'realBackhoeLoaderWheel', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realBackhoeLoaderWheelRear', x: 600, y: 236, z: 4 }
		]
	},
	{
		id: 'wheel-loader',
		name: 'Wheel loader',
		width: 760,
		height: 310,
		groundY: 278,
		palette: pal('#E9C46A', '#264653'),
		
		chassisPath: slab(760, 278, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realWheelLoaderBody', x: 424, y: 167, z: 0 },
			{ id: 'bucket', part: 'realWheelLoaderBucket', x: 62.75, y: 215.25, z: 2, cue: true },
			{ id: 'windscreen', part: 'realWheelLoaderWindows', x: 371, y: 149, z: 1 },
			{ id: 'door', part: 'realWheelLoaderDoor', x: 388, y: 217, z: 2 },
			{ id: 'front-bumper', part: 'realWheelLoaderFrontBumper', x: 259, y: 219, z: 3 },
			{ id: 'rear-bumper', part: 'realWheelLoaderRearBumper', x: 704, y: 170, z: 3 },
			{ id: 'front-lights', part: 'realWheelLoaderFrontLights', x: 335, y: 94, z: 4 },
			{ id: 'wheel-l', part: 'realWheelLoaderWheel', x: 160, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realWheelLoaderWheelRear', x: 620, y: 236, z: 4 }
		]
	},
	{
		id: 'motor-grader',
		name: 'Motor grader',
		width: 820,
		height: 300,
		groundY: 270,
		palette: pal('#F9C74F', '#264653'),
		
		chassisPath: slab(820, 270, 190),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMotorGraderBody', x: 431, y: 148.5, z: 0 },
			{ id: 'blade', part: 'realMotorGraderBlade', x: 394.5, y: 229, z: 2, cue: true },
			{ id: 'windscreen', part: 'realMotorGraderWindows', x: 584, y: 88, z: 1 },
			{ id: 'door', part: 'realMotorGraderDoor', x: 606, y: 115, z: 2 },
			{ id: 'front-bumper', part: 'realMotorGraderFrontBumper', x: 133, y: 185, z: 3 },
			{ id: 'rear-bumper', part: 'realMotorGraderRearBumper', x: 775, y: 178, z: 3 },
			{ id: 'front-lights', part: 'realMotorGraderFrontLights', x: 96, y: 183, z: 4 },
			{ id: 'wheel-l', part: 'realMotorGraderWheel', x: 160, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realMotorGraderWheelRear', x: 660, y: 236, z: 4 }
		]
	},
	// ── Heavy haulage ────────────────────────────────────────────────────────────────
	{
		id: 'articulated-hauler',
		name: 'Articulated hauler',
		width: 780,
		height: 310,
		groundY: 278,
		palette: pal('#F9C74F', '#2B2D42'),
		
		chassisPath: slab(780, 278, 190),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realArticulatedHaulerBody', x: 387, y: 155, z: 0 },
			{ id: 'tipper', part: 'realArticulatedHaulerTipper', x: 534, y: 128.5, z: 2, cue: true },
			{ id: 'windscreen', part: 'realArticulatedHaulerWindows', x: 158, y: 137, z: 1 },
			{ id: 'door', part: 'realArticulatedHaulerDoor', x: 192, y: 191, z: 2 },
			{ id: 'front-bumper', part: 'realArticulatedHaulerFrontBumper', x: 35, y: 246.5, z: 3 },
			{ id: 'rear-bumper', part: 'realArticulatedHaulerRearBumper', x: 686, y: 240, z: 3 },
			{ id: 'front-lights', part: 'realArticulatedHaulerFrontLights', x: 58, y: 222, z: 4 },
			{ id: 'wheel-l', part: 'realArticulatedHaulerWheel', x: 160, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realArticulatedHaulerWheelRear', x: 620, y: 236, z: 4 }
		]
	},
	{
		id: 'dump-truck',
		name: 'Dump truck',
		width: 760,
		height: 370,
		groundY: 272,
		palette: pal('#E63946', '#2B2D42'),
		
		chassisPath: slab(760, 272, 190),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realDumpTruckBody', x: 388, y: 155, z: 0 },
			{ id: 'dump-bed', part: 'realDumpTruckBed', x: 515, y: 135, z: 2, cue: true },
			{ id: 'windscreen', part: 'realDumpTruckWindows', x: 152, y: 138, z: 1 },
			{ id: 'door', part: 'realDumpTruckDoor', x: 237, y: 209, z: 2 },
			{ id: 'front-bumper', part: 'realDumpTruckFrontBumper', x: 38, y: 236, z: 3 },
			{ id: 'rear-bumper', part: 'realDumpTruckRearBumper', x: 738, y: 245, z: 3 },
			{ id: 'front-lights', part: 'realDumpTruckFrontLights', x: 39, y: 209, z: 4 },
			{ id: 'wheel-l', part: 'realDumpTruckWheel', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realDumpTruckWheelRear', x: 600, y: 236, z: 4 }
		]
	},
	{
		id: 'refrigerated-truck',
		name: 'Refrigerated truck',
		width: 780,
		height: 340,
		groundY: 272,
		palette: pal('#F7F9FC', '#457B9D'),
		
		chassisPath: slab(780, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realRefrigeratedTruckBody', x: 390, y: 160, z: 0 },
			{ id: 'fridge-unit', part: 'realRefrigeratedTruckFridgeUnit', x: 163, y: 82, z: 1, cue: true },
			{ id: 'windscreen', part: 'realRefrigeratedTruckWindscreen', x: 109, y: 149, z: 1 },
			{ id: 'door', part: 'realRefrigeratedTruckDoor', x: 513, y: 150, z: 2 },
			{ id: 'front-bumper', part: 'realRefrigeratedTruckFrontBumper', x: 21, y: 254, z: 3 },
			{ id: 'rear-bumper', part: 'realRefrigeratedTruckRearBumper', x: 760, y: 254, z: 3 },
			{ id: 'front-lights', part: 'realRefrigeratedTruckFrontLights', x: 38, y: 222, z: 4 },
			{ id: 'wheel-l', part: 'realRefrigeratedTruckWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realRefrigeratedTruckWheelRear', x: 620, y: 236, z: 4 }
		]
	},
	{
		id: 'box-truck',
		name: 'Box truck',
		width: 700,
		height: 340,
		groundY: 300,
		palette: pal('#2C5AA0', '#F4F6FA'),
		
		chassisPath: slab(700, 300, 160),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realBoxTruckBody', x: 356, y: 211, z: 0 },
			{ id: 'box', part: 'realBoxTruckCargoBox', x: 420, y: 182.5, z: 1, cue: true },
			{ id: 'windscreen', part: 'realBoxTruckWindscreen', x: 99, y: 173, z: 1 },
			{ id: 'door', part: 'realBoxTruckDoor', x: 166, y: 197, z: 2 },
			{ id: 'front-bumper', part: 'realBoxTruckFrontBumper', x: 56, y: 252, z: 3 },
			{ id: 'rear-bumper', part: 'realBoxTruckRearBumper', x: 659, y: 244, z: 3 },
			{ id: 'front-lights', part: 'realBoxTruckFrontLights', x: 52, y: 218, z: 4 },
			{ id: 'wheel-l', part: 'realBoxTruckWheelFront', x: 150, y: 264, z: 4 },
			{ id: 'wheel-r', part: 'realBoxTruckWheelRear', x: 560, y: 264, z: 4 }
		]
	},
	{
		id: 'curtain-side-lorry',
		name: 'Curtain-side lorry',
		width: 800,
		height: 360,
		groundY: 272,
		palette: pal('#457B9D', '#CED4DA'),
		
		chassisPath: slab(800, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCurtainSideLorryBody', x: 398, y: 171, z: 0 },
			{ id: 'curtain', part: 'realCurtainSideLorryCurtain', x: 444, y: 159.5, z: 1, cue: true },
			{ id: 'windscreen', part: 'realCurtainSideLorryWindscreen', x: 108, y: 144, z: 1 },
			{ id: 'door', part: 'realCurtainSideLorryDoor', x: 160, y: 219, z: 2 },
			{ id: 'front-bumper', part: 'realCurtainSideLorryFrontBumper', x: 19, y: 253, z: 3 },
			{ id: 'rear-bumper', part: 'realCurtainSideLorryRearBumper', x: 778, y: 255, z: 3 },
			{ id: 'front-lights', part: 'realCurtainSideLorryFrontLights', x: 38, y: 220, z: 4 },
			{ id: 'wheel-l', part: 'realCurtainSideLorryWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realCurtainSideLorryWheelRear', x: 640, y: 236, z: 4 }
		]
	},
	{
		id: 'skip-loader',
		name: 'Skip-loader truck',
		width: 680,
		height: 300,
		groundY: 244,
		palette: pal('#E76F51', '#2B2D42'),
		
		chassisPath: slab(680, 244, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realSkipLoaderBody', x: 338, y: 148, z: 0 },
			{ id: 'skip', part: 'realSkipLoaderSkip', x: 440, y: 114, z: 2, cue: true },
			{ id: 'windscreen', part: 'realSkipLoaderWindows', x: 122, y: 144, z: 1 },
			{ id: 'door', part: 'realSkipLoaderDoor', x: 164.5, y: 185.5, z: 2 },
			{ id: 'front-bumper', part: 'realSkipLoaderFrontBumper', x: 44, y: 205, z: 3 },
			{ id: 'rear-bumper', part: 'realSkipLoaderRearBumper', x: 652, y: 205, z: 3 },
			{ id: 'front-lights', part: 'realSkipLoaderFrontLights', x: 64, y: 203, z: 4 },
			{ id: 'wheel-l', part: 'realSkipLoaderWheel', x: 170, y: 216, z: 4 },
			{ id: 'wheel-r', part: 'realSkipLoaderWheelRear', x: 510, y: 216, z: 4 }
		]
	},
	{
		id: 'hook-lift-truck',
		name: 'Hook-lift truck',
		width: 700,
		height: 310,
		groundY: 250,
		palette: pal('#2A9D8F', '#264653'),
		
		chassisPath: slab(700, 250, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realHookLiftTruckBody', x: 354, y: 136, z: 0 },
			{ id: 'container', part: 'realHookLiftTruckContainer', x: 424, y: 129, z: 2, cue: true },
			{ id: 'windscreen', part: 'realHookLiftTruckWindows', x: 115.5, y: 147.5, z: 1 },
			{ id: 'door', part: 'realHookLiftTruckDoor', x: 149, y: 204, z: 2 },
			{ id: 'front-bumper', part: 'realHookLiftTruckFrontBumper', x: 27, y: 228, z: 3 },
			{ id: 'rear-bumper', part: 'realHookLiftTruckRearBumper', x: 689, y: 224, z: 3 },
			{ id: 'front-lights', part: 'realHookLiftTruckFrontLights', x: 50, y: 203, z: 4 },
			{ id: 'wheel-l', part: 'realHookLiftTruckWheel', x: 170, y: 222, z: 4 },
			{ id: 'wheel-r', part: 'realHookLiftTruckWheelRear', x: 520, y: 222, z: 4 }
		]
	},
	{
		id: 'livestock-truck',
		name: 'Livestock truck',
		width: 800,
		height: 300,
		groundY: 272,
		palette: pal('#8AC6D1', '#6D597A'),
		
		chassisPath: slab(800, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realLivestockTruckBody', x: 396, y: 149, z: 0 },
			{ id: 'roof-vents', part: 'realLivestockTruckRoofVents', x: 488, y: 42, z: 1, cue: true },
			{ id: 'windscreen', part: 'realLivestockTruckWindscreen', x: 107, y: 149, z: 1 },
			{ id: 'door', part: 'realLivestockTruckDoor', x: 111, y: 217, z: 2 },
			{ id: 'front-bumper', part: 'realLivestockTruckFrontBumper', x: 18, y: 255, z: 3 },
			{ id: 'rear-ramp', part: 'realLivestockTruckRearRamp', x: 776, y: 151, z: 3 },
			{ id: 'front-lights', part: 'realLivestockTruckFrontLights', x: 32, y: 223, z: 4 },
			{ id: 'wheel-l', part: 'realLivestockTruckWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realLivestockTruckWheelRear', x: 640, y: 236, z: 4 }
		]
	},
	{
		id: 'concrete-pump',
		name: 'Concrete pump truck',
		width: 760,
		height: 340,
		groundY: 262,
		palette: pal('#F4A261', '#264653'),
		
		chassisPath: slab(760, 262, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realConcretePumpBody', x: 379, y: 180, z: 0 },
			{ id: 'boom', part: 'realConcretePumpBoom', x: 464, y: 115, z: 2, cue: true },
			{ id: 'windscreen', part: 'realConcretePumpWindows', x: 109, y: 166, z: 1 },
			{ id: 'door', part: 'realConcretePumpDoor', x: 149, y: 214, z: 2 },
			{ id: 'front-bumper', part: 'realConcretePumpFrontBumper', x: 17, y: 215, z: 3 },
			{ id: 'rear-bumper', part: 'realConcretePumpRearBumper', x: 626, y: 247, z: 3 },
			{ id: 'front-lights', part: 'realConcretePumpFrontLights', x: 40, y: 218, z: 4 },
			{ id: 'wheel-l', part: 'realConcretePumpWheel', x: 170, y: 230, z: 4 },
			{ id: 'wheel-r', part: 'realConcretePumpWheelRear', x: 560, y: 230, z: 4 }
		]
	},
	{
		id: 'water-tanker',
		name: 'Water tanker',
		width: 780,
		height: 340,
		groundY: 272,
		palette: pal('#4E9BD4', '#F7F9FC'),
		
		chassisPath: slab(780, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realWaterTankerBody', x: 392, y: 177, z: 0 },
			{ id: 'tank', part: 'realWaterTankerTank', x: 444, y: 163, z: 1, cue: true },
			{ id: 'windscreen', part: 'realWaterTankerWindscreen', x: 111, y: 143, z: 1 },
			{ id: 'door', part: 'realWaterTankerDoor', x: 119, y: 215, z: 2 },
			{ id: 'front-bumper', part: 'realWaterTankerFrontBumper', x: 24, y: 250, z: 3 },
			{ id: 'rear-bumper', part: 'realWaterTankerRearBumper', x: 712, y: 258, z: 3 },
			{ id: 'front-lights', part: 'realWaterTankerFrontLights', x: 38, y: 221, z: 4 },
			{ id: 'wheel-l', part: 'realWaterTankerWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realWaterTankerWheelRear', x: 620, y: 236, z: 4 }
		]
	},
	{
		id: 'gritter-truck',
		name: 'Gritter truck',
		width: 700,
		height: 320,
		groundY: 252,
		palette: pal('#F9C74F', '#264653'),
		
		chassisPath: slab(700, 252, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realGritterTruckBody', x: 346, y: 162, z: 0 },
			{ id: 'hopper', part: 'realGritterTruckHopper', x: 528, y: 125, z: 2, cue: true },
			{ id: 'windscreen', part: 'realGritterTruckWindows', x: 153, y: 138, z: 1 },
			{ id: 'door', part: 'realGritterTruckDoor', x: 208, y: 193, z: 2 },
			{ id: 'front-bumper', part: 'realGritterTruckFrontBumper', x: 36, y: 182, z: 3 },
			{ id: 'rear-bumper', part: 'realGritterTruckRearBumper', x: 671, y: 232, z: 3 },
			{ id: 'front-lights', part: 'realGritterTruckFrontLights', x: 93, y: 211, z: 4 },
			{ id: 'wheel-l', part: 'realGritterTruckWheel', x: 170, y: 222, z: 4 },
			{ id: 'wheel-r', part: 'realGritterTruckWheelRear', x: 530, y: 222, z: 4 }
		]
	},
	{
		id: 'snow-blower',
		name: 'Snow blower',
		width: 680,
		height: 320,
		groundY: 252,
		palette: pal('#E9ECEF', '#1D3557'),
		
		chassisPath: slab(680, 252, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realSnowBlowerBody', x: 396, y: 139, z: 0 },
			{ id: 'chute', part: 'realSnowBlowerChute', x: 168, y: 85, z: 2, cue: true },
			{ id: 'windscreen', part: 'realSnowBlowerWindows', x: 240, y: 170, z: 1 },
			{ id: 'door', part: 'realSnowBlowerDoor', x: 274, y: 229, z: 2 },
			{ id: 'front-bumper', part: 'realSnowBlowerAuger', x: 92, y: 194.5, z: 3 },
			{ id: 'rear-bumper', part: 'realSnowBlowerRearBumper', x: 662, y: 234, z: 3 },
			{ id: 'front-lights', part: 'realSnowBlowerFrontLights', x: 221, y: 123, z: 4 },
			{ id: 'wheel-l', part: 'realSnowBlowerWheel', x: 200, y: 222, z: 4 },
			{ id: 'wheel-r', part: 'realSnowBlowerWheelRear', x: 520, y: 222, z: 4 }
		]
	},
	// ── Road works ───────────────────────────────────────────────────────────────────
	{
		id: 'road-planer',
		name: 'Road planer',
		width: 760,
		height: 320,
		groundY: 252,
		palette: pal('#F4A261', '#2B2D42'),
		
		chassisPath: slab(760, 252, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realRoadPlanerBody', x: 394, y: 138, z: 0 },
			{ id: 'wheel-front', part: 'realRoadPlanerWheelFront', x: 180, y: 222, z: 4 },
			{ id: 'wheel-rear', part: 'realRoadPlanerWheelRear', x: 600, y: 222, z: 4 },
			{ id: 'cutting-drum', part: 'realRoadPlanerDrum', x: 410, y: 221, z: 2, cue: true },
			{ id: 'windscreen', part: 'realRoadPlanerWindscreen', x: 570, y: 126, z: 1 },
			{ id: 'door', part: 'realRoadPlanerDoor', x: 652, y: 167, z: 2 },
			{ id: 'front-bumper', part: 'realRoadPlanerFrontBumper', x: 75, y: 202, z: 3 },
			{ id: 'rear-bumper', part: 'realRoadPlanerRearBumper', x: 677, y: 202, z: 3 },
			{ id: 'front-lights', part: 'realRoadPlanerFrontLights', x: 84, y: 178, z: 4 }
		]
	},
	{
		id: 'asphalt-paver',
		name: 'Asphalt paver',
		width: 700,
		height: 310,
		groundY: 246,
		palette: pal('#F9C74F', '#6B6B6B'),
		
		chassisPath: slab(700, 246, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realAsphaltPaverBody', x: 319, y: 129, z: 0 },
			{ id: 'wheel-front', part: 'realAsphaltPaverWheelFront', x: 170, y: 216, z: 4 },
			{ id: 'wheel-rear', part: 'realAsphaltPaverWheelRear', x: 520, y: 216, z: 4 },
			{ id: 'screed', part: 'realAsphaltPaverScreed', x: 628, y: 207, z: 2, cue: true },
			{ id: 'windscreen', part: 'realAsphaltPaverWindscreen', x: 250, y: 109.5, z: 1 },
			{ id: 'control-box', part: 'realAsphaltPaverControlBox', x: 167, y: 163, z: 2 },
			{ id: 'push-roller', part: 'realAsphaltPaverPushRoller', x: 34, y: 192, z: 3 },
			{ id: 'fuel-tank', part: 'realAsphaltPaverFuelTank', x: 526, y: 169, z: 3 },
			{ id: 'front-lights', part: 'realAsphaltPaverFrontLights', x: 52, y: 184, z: 4 }
		]
	},
	{
		id: 'sewer-cleaner',
		name: 'Sewer-cleaning truck',
		width: 660,
		height: 300,
		groundY: 244,
		palette: pal('#90BE6D', '#264653'),
		
		chassisPath: slab(660, 244, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realSewerCleanerBody', x: 332, y: 148, z: 0 },
			{ id: 'wheel-front', part: 'realSewerCleanerWheelFront', x: 170, y: 216, z: 4 },
			{ id: 'wheel-rear', part: 'realSewerCleanerWheelRear', x: 500, y: 216, z: 4 },
			{ id: 'hose-reel', part: 'realSewerCleanerReel', x: 598, y: 173, z: 2, cue: true },
			{ id: 'windscreen', part: 'realSewerCleanerWindscreen', x: 78, y: 132, z: 1 },
			{ id: 'door', part: 'realSewerCleanerDoor', x: 94, y: 193, z: 2 },
			{ id: 'front-bumper', part: 'realSewerCleanerFrontBumper', x: 24, y: 218, z: 3 },
			{ id: 'rear-bumper', part: 'realSewerCleanerRearBumper', x: 637, y: 228, z: 3 },
			{ id: 'front-lights', part: 'realSewerCleanerFrontLights', x: 40, y: 211, z: 4 }
		]
	},
	{
		id: 'airport-fuel-bowser',
		name: 'Airport fuel bowser',
		width: 660,
		height: 300,
		groundY: 244,
		palette: pal('#FFB703', '#023047'),
		
		chassisPath: slab(660, 244, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realAirportFuelBowserBody', x: 336, y: 157, z: 0 },
			{ id: 'wheel-l', part: 'realAirportFuelBowserWheel', x: 170, y: 216, z: 4 },
			{ id: 'wheel-r', part: 'realAirportFuelBowserWheel', x: 170, y: 216, z: 4, flip: true },
			{ id: 'special', part: 'realAirportFuelBowserTank', x: 373, y: 139, z: 1, cue: true },
			{ id: 'windscreen', part: 'realAirportFuelBowserWindows', x: 95, y: 145, z: 1 },
			{ id: 'door', part: 'realAirportFuelBowserDoor', x: 125, y: 186, z: 2 },
			{ id: 'front-bumper', part: 'realAirportFuelBowserFrontBumper', x: 26, y: 210, z: 3 },
			{ id: 'rear-bumper', part: 'realAirportFuelBowserRearBumper', x: 646, y: 206, z: 3 },
			{ id: 'front-lights', part: 'realAirportFuelBowserFrontLights', x: 50, y: 190, z: 4 }
		]
	},
	{
		id: 'mobile-library',
		name: 'Mobile library',
		width: 780,
		height: 340,
		groundY: 270,
		palette: pal('#8AC6D1', '#F2E8CF'),
		
		chassisPath: slab(780, 270, 160),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMobileLibraryBody', x: 423, y: 154, z: 0 },
			{ id: 'wheel-l', part: 'realMobileLibraryWheel', x: 620, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realMobileLibraryWheel', x: 620, y: 236, z: 4, flip: true },
			{ id: 'special', part: 'realMobileLibraryShelves', x: 320, y: 148, z: 1, cue: true },
			{ id: 'windscreen', part: 'realMobileLibraryRoofVent', x: 332, y: 72, z: 1 },
			{ id: 'door', part: 'realMobileLibraryDoor', x: 579, y: 177, z: 2 },
			{ id: 'front-bumper', part: 'realMobileLibraryFrontBumper', x: 768, y: 236, z: 3 },
			{ id: 'rear-bumper', part: 'realMobileLibraryRearBumper', x: 66, y: 234, z: 3 },
			{ id: 'front-lights', part: 'realMobileLibraryFrontLights', x: 762, y: 208, z: 4 }
		]
	},
	{
		id: 'mobile-clinic',
		name: 'Mobile clinic',
		width: 780,
		height: 340,
		groundY: 270,
		palette: pal('#F7F9FC', '#E63946'),
		
		chassisPath: slab(780, 270, 160),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMobileClinicBody', x: 423, y: 152, z: 0 },
			{ id: 'wheel-l', part: 'realMobileClinicWheel', x: 620, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realMobileClinicWheel', x: 620, y: 236, z: 4, flip: true },
			{ id: 'special', part: 'realMobileClinicCross', x: 376, y: 68, z: 1, cue: true },
			{ id: 'windscreen', part: 'realMobileClinicWindscreen', x: 368, y: 144, z: 1 },
			{ id: 'door', part: 'realMobileClinicDoor', x: 579, y: 177, z: 2 },
			{ id: 'front-bumper', part: 'realMobileClinicFrontBumper', x: 768, y: 236, z: 3 },
			{ id: 'rear-bumper', part: 'realMobileClinicRearBumper', x: 66, y: 234, z: 3 },
			{ id: 'front-lights', part: 'realMobileClinicFrontLights', x: 762, y: 208, z: 4 }
		]
	},
	{
		id: 'parcel-lorry',
		name: 'Parcel lorry',
		width: 780,
		height: 360,
		groundY: 272,
		palette: pal('#C1121F', '#F2E8CF'),
		
		chassisPath: slab(780, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realParcelLorryBody', x: 394, y: 150, z: 0 },
			{ id: 'wheel-l', part: 'realParcelLorryWheel', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realParcelLorryWheel', x: 150, y: 236, z: 4, flip: true },
			{ id: 'special', part: 'realParcelLorryParcels', x: 336, y: 140, z: 2, cue: true },
			{ id: 'windscreen', part: 'realParcelLorryWindows', x: 111, y: 144, z: 1 },
			{ id: 'door', part: 'realParcelLorryDoor', x: 520, y: 151, z: 2 },
			{ id: 'front-bumper', part: 'realParcelLorryFrontBumper', x: 16, y: 254, z: 3 },
			{ id: 'rear-bumper', part: 'realParcelLorryRearBumper', x: 768, y: 254, z: 3 },
			{ id: 'front-lights', part: 'realParcelLorryFrontLights', x: 36, y: 226, z: 4 }
		]
	},
	{
		id: 'removals-van',
		name: 'Removals van',
		width: 780,
		height: 360,
		groundY: 272,
		palette: pal('#6A994E', '#F2E8CF'),
		
		chassisPath: slab(780, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realRemovalsVanBody', x: 390, y: 143, z: 0 },
			{ id: 'wheel-l', part: 'realRemovalsVanWheel', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realRemovalsVanWheel', x: 150, y: 236, z: 4, flip: true },
			{ id: 'special', part: 'realRemovalsVanSofa', x: 297, y: 130, z: 2, cue: true },
			{ id: 'windscreen', part: 'realRemovalsVanWindows', x: 111, y: 142, z: 1 },
			{ id: 'door', part: 'realRemovalsVanDoor', x: 516, y: 151, z: 2 },
			{ id: 'front-bumper', part: 'realRemovalsVanFrontBumper', x: 16, y: 254, z: 3 },
			{ id: 'rear-bumper', part: 'realRemovalsVanRearBumper', x: 762, y: 256, z: 3 },
			{ id: 'front-lights', part: 'realRemovalsVanFrontLights', x: 36, y: 228, z: 4 }
		]
	},
	// ── Public transport ─────────────────────────────────────────────────────────────
	{
		id: 'double-decker',
		name: 'Double-decker bus',
		width: 760,
		height: 400,
		groundY: 360,
		palette: pal('#E63946', '#F7F9FC'),
		
		chassisPath: slab(760, 360, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realDoubleDeckerBody', x: 383, y: 201, z: 0 },
			{ id: 'destination', part: 'realDoubleDeckerDestination', x: 680.5, y: 82, z: 1, cue: true },
			{ id: 'windscreen', part: 'realDoubleDeckerWindscreen', x: 405, y: 204, z: 1 },
			{ id: 'door', part: 'realDoubleDeckerDoor', x: 618, y: 255, z: 2 },
			{ id: 'front-bumper', part: 'realDoubleDeckerFrontBumper', x: 720, y: 319, z: 3 },
			{ id: 'rear-bumper', part: 'realDoubleDeckerRearBumper', x: 42, y: 319, z: 3 },
			{ id: 'front-lights', part: 'realDoubleDeckerFrontLights', x: 722, y: 291, z: 4 },
			{ id: 'wheel-l', part: 'realDoubleDeckerWheelFront', x: 600, y: 324, z: 4 },
			{ id: 'wheel-r', part: 'realDoubleDeckerWheelRear', x: 160, y: 324, z: 4 }
		]
	},
	{
		id: 'bendy-bus',
		name: 'Bendy bus',
		width: 900,
		height: 340,
		groundY: 272,
		palette: pal('#F9C74F', '#2B2D42'),
		
		chassisPath: slab(900, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realBendyBusBody', x: 460, y: 168, z: 0 },
			{ id: 'bendy-joint', part: 'realBendyBusBendyJoint', x: 462, y: 157, z: 1, cue: true },
			{ id: 'windscreen', part: 'realBendyBusWindscreen', x: 468, y: 122, z: 1 },
			{ id: 'door', part: 'realBendyBusDoor', x: 769, y: 165, z: 2 },
			{ id: 'front-bumper', part: 'realBendyBusFrontBumper', x: 859, y: 235, z: 3 },
			{ id: 'rear-bumper', part: 'realBendyBusRearBumper', x: 61, y: 235, z: 3 },
			{ id: 'front-lights', part: 'realBendyBusFrontLights', x: 849, y: 199, z: 4 },
			{ id: 'wheel-l', part: 'realBendyBusWheelFront', x: 760, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realBendyBusWheelRear', x: 150, y: 236, z: 4 }
		]
	},
	{
		id: 'coach-bus',
		name: 'Coach bus',
		width: 860,
		height: 360,
		groundY: 288,
		palette: pal('#457B9D', '#F7F9FC'),
		
		chassisPath: slab(860, 288, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCoachBusBody', x: 445, y: 155, z: 0 },
			{ id: 'destination', part: 'realCoachBusDestinationBoard', x: 790, y: 79, z: 1, cue: true },
			{ id: 'windscreen', part: 'realCoachBusWindscreen', x: 452, y: 134, z: 1 },
			{ id: 'door', part: 'realCoachBusDoor', x: 714, y: 170, z: 2 },
			{ id: 'front-bumper', part: 'realCoachBusFrontBumper', x: 817, y: 237, z: 3 },
			{ id: 'rear-bumper', part: 'realCoachBusRearBumper', x: 66, y: 240, z: 3 },
			{ id: 'front-lights', part: 'realCoachBusFrontLights', x: 814, y: 205, z: 4 },
			{ id: 'wheel-l', part: 'realCoachBusWheelFront', x: 640, y: 252, z: 4 },
			{ id: 'wheel-r', part: 'realCoachBusWheelRear', x: 170, y: 252, z: 4 }
		]
	},
	{
		id: 'trolleybus',
		name: 'Trolleybus',
		width: 820,
		height: 400,
		groundY: 272,
		palette: pal('#2A9D8F', '#F2E8CF'),
		
		chassisPath: slab(820, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realTrolleybusBody', x: 435.5, y: 144, z: 0 },
			{ id: 'poles', part: 'realTrolleybusTrolleyPoles', x: 400, y: 68, z: 1, cue: true },
			{ id: 'windscreen', part: 'realTrolleybusWindscreen', x: 432, y: 142, z: 1 },
			{ id: 'door', part: 'realTrolleybusDoor', x: 689, y: 180, z: 2 },
			{ id: 'front-bumper', part: 'realTrolleybusFrontBumper', x: 801, y: 236, z: 3 },
			{ id: 'rear-bumper', part: 'realTrolleybusRearBumper', x: 62, y: 238, z: 3 },
			{ id: 'front-lights', part: 'realTrolleybusFrontLights', x: 795, y: 206, z: 4 },
			{ id: 'wheel-l', part: 'realTrolleybusWheelFront', x: 640, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realTrolleybusWheelRear', x: 160, y: 236, z: 4 }
		]
	},
	{
		id: 'airport-shuttle',
		name: 'Airport shuttle bus',
		width: 760,
		height: 320,
		groundY: 262,
		palette: pal('#F7F9FC', '#457B9D'),
		
		chassisPath: slab(760, 262, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realAirportShuttleBody', x: 390, y: 162, z: 0 },
			{ id: 'sign', part: 'realAirportShuttleShuttleSign', x: 516, y: 85, z: 1, cue: true },
			{ id: 'windscreen', part: 'realAirportShuttleWindscreen', x: 404, y: 140, z: 1 },
			{ id: 'door', part: 'realAirportShuttleDoor', x: 582, y: 176, z: 2 },
			{ id: 'front-bumper', part: 'realAirportShuttleFrontBumper', x: 709, y: 232, z: 3 },
			{ id: 'rear-bumper', part: 'realAirportShuttleRearBumper', x: 62, y: 236, z: 3 },
			{ id: 'front-lights', part: 'realAirportShuttleFrontLights', x: 708, y: 203, z: 4 },
			{ id: 'wheel-l', part: 'realAirportShuttleWheelFront', x: 640, y: 228, z: 4 },
			{ id: 'wheel-r', part: 'realAirportShuttleWheelRear', x: 160, y: 228, z: 4 }
		]
	},
	{
		id: 'light-rail-train',
		name: 'Light-rail train',
		width: 900,
		height: 380,
		groundY: 272,
		palette: pal('#E76F51', '#F2E8CF'),
		
		chassisPath: slab(900, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realLightRailTrainBody', x: 458, y: 135, z: 0 },
			{ id: 'bendy-joint', part: 'realLightRailTrainBellows', x: 452, y: 189, z: 1, cue: true },
			{ id: 'windscreen', part: 'realLightRailTrainWindows', x: 463, y: 146, z: 1 },
			{ id: 'door', part: 'realLightRailTrainDoor', x: 598, y: 180, z: 2 },
			{ id: 'front-bumper', part: 'realLightRailTrainFrontBumper', x: 872, y: 245, z: 3 },
			{ id: 'rear-bumper', part: 'realLightRailTrainRearBumper', x: 44, y: 247, z: 3 },
			{ id: 'front-lights', part: 'realLightRailTrainFrontLights', x: 853, y: 213, z: 4 },
			{ id: 'wheel-l', part: 'realLightRailTrainWheelFront', x: 700, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realLightRailTrainWheelRear', x: 150, y: 236, z: 4 }
		]
	},
	{
		id: 'metro-train',
		name: 'Metro train',
		width: 900,
		height: 380,
		groundY: 272,
		palette: pal('#F1FAEE', '#1D3557'),
		
		chassisPath: slab(900, 272, 170),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMetroTrainBody', x: 461, y: 128, z: 0 },
			{ id: 'destination', part: 'realMetroTrainDestination', x: 726, y: 86, z: 1, cue: true },
			{ id: 'windscreen', part: 'realMetroTrainWindows', x: 477, y: 148, z: 1 },
			{ id: 'door', part: 'realMetroTrainDoor', x: 608, y: 164, z: 2 },
			{ id: 'rear-doors', part: 'realMetroTrainRearDoors', x: 248, y: 164, z: 2 },
			{ id: 'front-bumper', part: 'realMetroTrainFrontBumper', x: 848, y: 239, z: 3 },
			{ id: 'front-lights', part: 'realMetroTrainFrontLights', x: 834, y: 208, z: 4 },
			{ id: 'wheel-l', part: 'realMetroTrainWheelFront', x: 700, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realMetroTrainWheelRear', x: 150, y: 236, z: 4 }
		]
	},
	// ── Emergency and service ────────────────────────────────────────────────────────
	{
		id: 'aerial-ladder',
		name: 'Aerial ladder truck',
		width: 780,
		height: 360,
		groundY: 300,
		palette: pal('#E63946', '#F7F9FC'),
		
		chassisPath: slab(780, 300, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realAerialLadderBody', x: 386, y: 189, z: 0 },
			{ id: 'windscreen', part: 'realAerialLadderWindscreen', x: 77, y: 164, z: 1 },
			{ id: 'aerial-ladder', part: 'realAerialLadderLadder', x: 478, y: 135, z: 1, cue: true },
			{ id: 'door', part: 'realAerialLadderDoor', x: 160, y: 218, z: 2 },
			{ id: 'front-bumper', part: 'realAerialLadderFrontBumper', x: 23, y: 252, z: 3 },
			{ id: 'rear-bumper', part: 'realAerialLadderRearStep', x: 722, y: 275, z: 3 },
			{ id: 'front-lights', part: 'realAerialLadderFrontLights', x: 39, y: 230, z: 4 },
			{ id: 'wheel-l', part: 'realAerialLadderWheelFront', x: 180, y: 268, z: 4 },
			{ id: 'wheel-r', part: 'realAerialLadderWheelRear', x: 620, y: 268, z: 4, flip: true }
		]
	},
	{
		id: 'airport-fire-truck',
		name: 'Airport fire truck',
		width: 720,
		height: 340,
		groundY: 296,
		palette: pal('#C1121F', '#F9C74F'),
		
		chassisPath: slab(720, 296, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realAirportFireTruckBody', x: 358, y: 200, z: 0 },
			{ id: 'windscreen', part: 'realAirportFireTruckWindscreen', x: 87, y: 179, z: 1 },
			{ id: 'water-monitor', part: 'realAirportFireTruckMonitor', x: 282, y: 129, z: 1, cue: true },
			{ id: 'door', part: 'realAirportFireTruckDoor', x: 156, y: 190, z: 2 },
			{ id: 'front-bumper', part: 'realAirportFireTruckFrontBumper', x: 30, y: 248, z: 3 },
			{ id: 'rear-bumper', part: 'realAirportFireTruckRearStep', x: 700, y: 251, z: 3 },
			{ id: 'front-lights', part: 'realAirportFireTruckGrille', x: 70, y: 223, z: 4 },
			{ id: 'wheel-l', part: 'realAirportFireTruckWheelFront', x: 180, y: 260, z: 4 },
			{ id: 'wheel-r', part: 'realAirportFireTruckWheelRear', x: 570, y: 260, z: 4, flip: true }
		]
	},
	{
		id: 'hazmat-truck',
		name: 'Hazmat truck',
		width: 680,
		height: 320,
		groundY: 282,
		palette: pal('#F9C74F', '#1D3557'),
		
		chassisPath: slab(680, 282, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realHazmatTruckBody', x: 330, y: 184, z: 0 },
			{ id: 'windscreen', part: 'realHazmatTruckWindscreen', x: 77, y: 158, z: 1 },
			{ id: 'chemical-tank', part: 'realHazmatTruckTank', x: 393, y: 186, z: 1, cue: true },
			{ id: 'door', part: 'realHazmatTruckDoor', x: 159, y: 222, z: 2 },
			{ id: 'front-bumper', part: 'realHazmatTruckFrontBumper', x: 19, y: 258, z: 3 },
			{ id: 'rear-bumper', part: 'realHazmatTruckRearBumper', x: 619.5, y: 267, z: 3 },
			{ id: 'front-lights', part: 'realHazmatTruckFrontLights', x: 40, y: 237, z: 4 },
			{ id: 'wheel-l', part: 'realHazmatTruckWheelFront', x: 170, y: 254, z: 4 },
			{ id: 'wheel-r', part: 'realHazmatTruckWheelRear', x: 510, y: 254, z: 4, flip: true }
		]
	},
	{
		id: 'police-van',
		name: 'Police van',
		width: 720,
		height: 340,
		groundY: 272,
		palette: pal('#1D3557', '#F1FAEE'),
		
		chassisPath: slab(720, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realPoliceVanBody', x: 359, y: 163, z: 0 },
			{ id: 'windscreen', part: 'realPoliceVanWindscreen', x: 121, y: 145, z: 1 },
			{ id: 'light-bar', part: 'realPoliceVanLightBar', x: 231, y: 74, z: 1, cue: true },
			{ id: 'door', part: 'realPoliceVanDoor', x: 363, y: 179, z: 2 },
			{ id: 'front-bumper', part: 'realPoliceVanFrontBumper', x: 23, y: 249, z: 3 },
			{ id: 'rear-bumper', part: 'realPoliceVanRearBumper', x: 697, y: 245, z: 3 },
			{ id: 'front-lights', part: 'realPoliceVanFrontLights', x: 43, y: 215, z: 4 },
			{ id: 'wheel-l', part: 'realPoliceVanWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realPoliceVanWheelRear', x: 580, y: 236, z: 4, flip: true }
		]
	},
	{
		id: 'rescue-truck',
		name: 'Rescue truck',
		width: 700,
		height: 330,
		groundY: 292,
		palette: pal('#E63946', '#F1FAEE'),
		
		chassisPath: slab(700, 292, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realRescueTruckBody', x: 348, y: 183, z: 0 },
			{ id: 'windscreen', part: 'realRescueTruckWindscreen', x: 75, y: 149, z: 1 },
			{ id: 'light-bar', part: 'realRescueTruckLightBar', x: 146, y: 113, z: 1, cue: true },
			{ id: 'door', part: 'realRescueTruckDoor', x: 156, y: 176, z: 2 },
			{ id: 'front-bumper', part: 'realRescueTruckFrontBumper', x: 29, y: 257, z: 3 },
			{ id: 'rear-bumper', part: 'realRescueTruckRearBumper', x: 672, y: 256, z: 3 },
			{ id: 'front-lights', part: 'realRescueTruckFrontLights', x: 52, y: 233, z: 4 },
			{ id: 'wheel-l', part: 'realRescueTruckWheelFront', x: 170, y: 262, z: 4 },
			{ id: 'wheel-r', part: 'realRescueTruckWheelRear', x: 550, y: 262, z: 4, flip: true }
		]
	},
	{
		id: 'cherry-picker',
		name: 'Cherry picker',
		width: 700,
		height: 360,
		groundY: 300,
		palette: pal('#F4A261', '#264653'),
		
		chassisPath: slab(700, 300, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCherryPickerBody', x: 329, y: 179, z: 0 },
			{ id: 'wheel-front', part: 'realCherryPickerWheelFront', x: 180, y: 272, z: 4 },
			{ id: 'wheel-rear', part: 'realCherryPickerWheelRear', x: 520, y: 272, z: 4 },
			{ id: 'boom', part: 'realCherryPickerBoom', x: 291, y: 62, z: 2, cue: true },
			{ id: 'windscreen', part: 'realCherryPickerWindscreen', x: 116.5, y: 148.5, z: 1 },
			{ id: 'door', part: 'realCherryPickerDoor', x: 203, y: 185, z: 2 },
			{ id: 'front-bumper', part: 'realCherryPickerFrontBumper', x: 30, y: 252, z: 3 },
			{ id: 'rear-bumper', part: 'realCherryPickerRearBumper', x: 628, y: 252, z: 3 },
			{ id: 'front-lights', part: 'realCherryPickerFrontLights', x: 56, y: 240, z: 4 }
		]
	},
	{
		id: 'scissor-lift',
		name: 'Scissor lift',
		width: 540,
		height: 360,
		groundY: 316,
		palette: pal('#F9C74F', '#6B6B6B'),
		
		chassisPath: slab(540, 316, 100),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realScissorLiftBody', x: 265, y: 265, z: 0 },
			{ id: 'wheel-front', part: 'realScissorLiftWheelFront', x: 150, y: 294, z: 4 },
			{ id: 'wheel-rear', part: 'realScissorLiftWheelRear', x: 380, y: 294, z: 4 },
			{ id: 'scissor-stack', part: 'realScissorLiftScissor', x: 265, y: 186, z: 1, cue: true },
			{ id: 'platform', part: 'realScissorLiftPlatform', x: 265, y: 93.5, z: 1 },
			{ id: 'gate', part: 'realScissorLiftGate', x: 159, y: 81, z: 2 },
			{ id: 'control-box', part: 'realScissorLiftControlBox', x: 319, y: 267, z: 2 },
			{ id: 'beacon', part: 'realScissorLiftBeacon', x: 363, y: 41.5, z: 2 },
			{ id: 'base-plate', part: 'realScissorLiftBasePlate', x: 265, y: 244, z: 1 }
		]
	},
	{
		id: 'all-terrain-crane',
		name: 'All-terrain crane',
		width: 800,
		height: 360,
		groundY: 320,
		palette: pal('#F9C74F', '#2B2D42'),
		
		chassisPath: slab(800, 320, 160),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realAllTerrainCraneBody', x: 398, y: 233, z: 0 },
			{ id: 'wheel-front', part: 'realAllTerrainCraneWheelFront', x: 180, y: 288, z: 4 },
			{ id: 'wheel-rear', part: 'realAllTerrainCraneWheelRear', x: 650, y: 288, z: 4 },
			{ id: 'boom', part: 'realAllTerrainCraneBoom', x: 408.8, y: 148.5, z: 2, cue: true },
			{ id: 'windscreen', part: 'realAllTerrainCraneWindscreen', x: 56.5, y: 229, z: 1 },
			{ id: 'door', part: 'realAllTerrainCraneDoor', x: 109, y: 236, z: 2 },
			{ id: 'front-bumper', part: 'realAllTerrainCraneFrontBumper', x: 26, y: 272, z: 3 },
			{ id: 'rear-outrigger', part: 'realAllTerrainCraneRearOutrigger', x: 720, y: 293, z: 3 },
			{ id: 'front-lights', part: 'realAllTerrainCraneFrontLights', x: 38, y: 270, z: 4 }
		]
	},
	{
		id: 'side-loader-garbage',
		name: 'Side-loader garbage truck',
		width: 720,
		height: 340,
		groundY: 300,
		palette: pal('#2A9D8F', '#264653'),
		
		chassisPath: slab(720, 300, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realSideLoaderGarbageBody', x: 358, y: 175, z: 0 },
			{ id: 'wheel-front', part: 'realSideLoaderGarbageWheelFront', x: 170, y: 268, z: 4 },
			{ id: 'wheel-rear', part: 'realSideLoaderGarbageWheelRear', x: 560, y: 268, z: 4 },
			{ id: 'wheelie-bin', part: 'realSideLoaderGarbageBin', x: 324, y: 259.5, z: 2, cue: true },
			{ id: 'windscreen', part: 'realSideLoaderGarbageWindscreen', x: 72, y: 162, z: 1 },
			{ id: 'door', part: 'realSideLoaderGarbageDoor', x: 141, y: 224, z: 2 },
			{ id: 'front-bumper', part: 'realSideLoaderGarbageFrontBumper', x: 26, y: 257, z: 3 },
			{ id: 'rear-panel', part: 'realSideLoaderGarbageRearPanel', x: 672, y: 217, z: 3 },
			{ id: 'front-lights', part: 'realSideLoaderGarbageFrontLights', x: 44, y: 228, z: 4 }
		]
	},
	{
		id: 'recycling-truck',
		name: 'Recycling truck',
		width: 700,
		height: 330,
		groundY: 292,
		palette: pal('#457B9D', '#90BE6D'),
		
		chassisPath: slab(700, 292, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realRecyclingTruckBody', x: 356, y: 166, z: 0 },
			{ id: 'wheel-l', part: 'realRecyclingTruckWheel', x: 170, y: 262, z: 4 },
			{ id: 'wheel-r', part: 'realRecyclingTruckWheel', x: 170, y: 262, z: 4, flip: true },
			{ id: 'special', part: 'realRecyclingTruckBays', x: 394, y: 198, z: 2, cue: true },
			{ id: 'windscreen', part: 'realRecyclingTruckWindows', x: 134, y: 160, z: 1 },
			{ id: 'door', part: 'realRecyclingTruckDoor', x: 174, y: 235, z: 2 },
			{ id: 'front-bumper', part: 'realRecyclingTruckFrontBumper', x: 28, y: 265, z: 3 },
			{ id: 'rear-bumper', part: 'realRecyclingTruckHopper', x: 637, y: 207, z: 3 },
			{ id: 'front-lights', part: 'realRecyclingTruckFrontLights', x: 52, y: 220, z: 4 }
		]
	},
	{
		id: 'mini-dumper',
		name: 'Mini dumper',
		width: 620,
		height: 300,
		groundY: 266,
		palette: pal('#F4A261', '#2B2D42'),
		
		chassisPath: slab(620, 266, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMiniDumperBody', x: 373, y: 186, z: 0 },
			{ id: 'wheel-front', part: 'realMiniDumperWheelFront', x: 140, y: 236, z: 4 },
			{ id: 'wheel-rear', part: 'realMiniDumperWheelRear', x: 460, y: 236, z: 4 },
			{ id: 'skip', part: 'realMiniDumperSkip', x: 143, y: 172, z: 1, cue: true },
			{ id: 'seat', part: 'realMiniDumperSeat', x: 374, y: 165, z: 2 },
			{ id: 'roll-bar', part: 'realMiniDumperRollBar', x: 495, y: 148, z: 2 },
			{ id: 'skip-rail', part: 'realMiniDumperSkipRail', x: 143, y: 164, z: 2 },
			{ id: 'discharge-lip', part: 'realMiniDumperDischargeLip', x: 65, y: 179.5, z: 2 },
			{ id: 'beacon', part: 'realMiniDumperBeacon', x: 495, y: 98, z: 2 }
		]
	},
	{
		id: 'ice-cream-truck',
		name: 'Ice-cream truck',
		width: 620,
		height: 330,
		groundY: 288,
		palette: pal('#F7C8E0', '#F9C74F'),
		
		chassisPath: slab(620, 288, 160),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realIceCreamTruckBody', x: 305, y: 201, z: 0 },
			{ id: 'wheel-l', part: 'realIceCreamTruckWheel', x: 150, y: 258, z: 4 },
			{ id: 'wheel-r', part: 'realIceCreamTruckWheel', x: 150, y: 258, z: 4, flip: true },
			{ id: 'special', part: 'realIceCreamTruckCone', x: 349.5, y: 86.5, z: 1, cue: true },
			{ id: 'windscreen', part: 'realIceCreamTruckWindows', x: 144, y: 172, z: 1 },
			{ id: 'door', part: 'realIceCreamTruckDoor', x: 178, y: 227, z: 2 },
			{ id: 'front-bumper', part: 'realIceCreamTruckFrontBumper', x: 20, y: 262, z: 3 },
			{ id: 'rear-bumper', part: 'realIceCreamTruckRearBumper', x: 590, y: 260, z: 3 },
			{ id: 'front-lights', part: 'realIceCreamTruckFrontLights', x: 47, y: 233, z: 4 }
		]
	},
	{
		id: 'milk-float',
		name: 'Milk float',
		width: 560,
		height: 300,
		groundY: 264,
		palette: pal('#F7F9FC', '#457B9D'),
		
		chassisPath: slab(560, 264, 140),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMilkFloatBody', x: 280, y: 150, z: 0 },
			{ id: 'crates', part: 'realMilkFloatCrates', x: 337, y: 146, z: 2, cue: true },
			{ id: 'windscreen', part: 'realMilkFloatWindows', x: 95, y: 119.5, z: 1 },
			{ id: 'canopy', part: 'realMilkFloatCanopy', x: 293, y: 74, z: 3 },
			{ id: 'dash', part: 'realMilkFloatDash', x: 134, y: 181, z: 2 },
			{ id: 'seat', part: 'realMilkFloatSeat', x: 186, y: 177, z: 3 },
			{ id: 'front-bumper', part: 'realMilkFloatFrontBumper', x: 73, y: 209, z: 3 },
			{ id: 'wheel-l', part: 'realMilkFloatWheelFront', x: 130, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realMilkFloatWheelRear', x: 400, y: 236, z: 4 }
		]
	},
	{
		id: 'steam-roller',
		name: 'Steam roller',
		width: 700,
		height: 310,
		groundY: 272,
		palette: pal('#C1121F', '#2B2D42'),
		
		chassisPath: slab(700, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realSteamRollerBody', x: 431, y: 155, z: 0 },
			{ id: 'wheel-front', part: 'realSteamRollerDrum', x: 160, y: 224, z: 4, cue: true },
			{ id: 'wheel-rear', part: 'realSteamRollerWheelRear', x: 560, y: 242, z: 4 },
			{ id: 'wheel-far', part: 'realSteamRollerWheelFar', x: 592, y: 245, z: 3 },
			{ id: 'canopy', part: 'realSteamRollerCanopy', x: 544, y: 153, z: 2 },
			{ id: 'control-levers', part: 'realSteamRollerLevers', x: 515, y: 189.5, z: 2 },
			{ id: 'headlamp', part: 'realSteamRollerHeadlamp', x: 214, y: 124, z: 4 },
			{ id: 'drawbar', part: 'realSteamRollerDrawbar', x: 657, y: 228, z: 3 },
			{ id: 'chimney', part: 'realSteamRollerChimney', x: 247, y: 99, z: 3 }
		]
	},
	{
		id: 'quad-bike',
		name: 'Quad bike',
		width: 560,
		height: 300,
		groundY: 266,
		palette: pal('#E63946', '#2B2D42'),
		
		chassisPath: slab(560, 266, 110),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realQuadBikeBody', x: 265, y: 196, z: 0 },
			{ id: 'rack', part: 'realQuadBikeRack', x: 407, y: 180, z: 2, cue: true },
			{ id: 'seat', part: 'realQuadBikeSeat', x: 311, y: 184, z: 1 },
			{ id: 'bars', part: 'realQuadBikeBars', x: 204, y: 172, z: 1 },
			{ id: 'front-rack', part: 'realQuadBikeFrontRack', x: 143, y: 180, z: 2 },
			{ id: 'engine', part: 'realQuadBikeEngine', x: 312, y: 223, z: 2 },
			{ id: 'footboards', part: 'realQuadBikeFootboards', x: 282, y: 234, z: 2 },
			{ id: 'wheel-l', part: 'realQuadBikeWheelFront', x: 130, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realQuadBikeWheelRear', x: 400, y: 236, z: 4 }
		]
	},
	{
		id: 'air-ambulance',
		name: 'Air ambulance',
		width: 760,
		height: 380,
		groundY: 330,
		flight: true,
		palette: pal('#F7F9FC', '#E63946'),
		
		chassisPath: 'M76,256 Q78,230 96,214 Q116,202 140,200 L294,198 L294,176 L336,176 L336,198 L436,198 Q454,198 466,206 L650,216 Q662,217 670,212 L686,166 Q690,156 698,158 L712,164 Q720,168 720,178 L720,246 Q720,254 712,254 L650,254 Q620,254 596,262 L520,286 Q490,293 470,294 L430,296 L392,296 L390,306 Q389,312 382,312 L336,312 Q329,312 328,306 L326,296 L250,296 Q180,296 150,292 Q116,288 96,278 Q78,270 76,256 Z',
		realistic: true,
		slots: [
			{ id: 'body', part: 'realAirAmbulanceHull', x: 398, y: 234, z: 0 },
			{ id: 'skid-front', part: 'realAirAmbulanceSkidFront', x: 201, y: 311, z: 4 },
			{ id: 'skid-rear', part: 'realAirAmbulanceSkidRear', x: 358, y: 311, z: 4 },
			{ id: 'rotor', part: 'realAirAmbulanceRotor', x: 315, y: 150, z: 2, cue: true },
			{ id: 'canopy', part: 'realAirAmbulanceCanopy', x: 143, y: 228.5, z: 1 },
			{ id: 'door', part: 'realAirAmbulanceDoor', x: 291, y: 246, z: 1 },
			{ id: 'winch', part: 'realAirAmbulanceWinch', x: 358, y: 301, z: 3 },
			{ id: 'tail-rotor', part: 'realAirAmbulanceTailRotor', x: 720, y: 204, z: 2 },
			{ id: 'searchlight', part: 'realAirAmbulanceSearchlight', x: 88, y: 254, z: 3 }
		]
	}];
