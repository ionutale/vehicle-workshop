import { FLEET } from './fleet';
import type { PartId, Role } from './parts';

export interface Slot {
	id: string;
	part: PartId;
	/** Anchor in vehicle units; the part's path origin lands here. */
	x: number;
	y: number;
	flip?: boolean;
	/** Per-slot size multiplier; the tractor's rear wheels use this. */
	scale?: number;
	/** The piece that names the vehicle; always in the four-piece start. */
	cue?: boolean;
	z: number;
}

export interface Vehicle {
	id: string;
	/** Adult-facing only; never rendered as text. */
	name: string;
	width: number;
	height: number;
	/** Vehicle-unit y where the tyres meet the road. */
	groundY: number;
	palette: Record<Role, string>;
	/** Dash-drawn silhouette, shown only while no slot is filled. */
	chassisPath: string;
	slots: Slot[];
	/** Cut-out realistic art; the full illustration supplies each part tile. */
	realistic?: boolean;
	/** Leaves the road on the drive and settles back for the arrival. */
	flight?: boolean;
}

const palette = (
	shell: string,
	trim: string,
	glass = '#CFEFFF',
	rubber = '#2B2D42',
	lamp = '#FFE066'
): Record<Role, string> => ({ shell, trim, glass, rubber, lamp });

export const VEHICLES: Vehicle[] = [
	{
		id: 'car',
		name: 'Car',
		width: 600,
		height: 260,
		groundY: 235,
		palette: palette('#4EA8DE', '#FFF9EC'),
		
		chassisPath: 'M20,150 Q20,145 26,145 L150,145 L170,105 Q178,90 196,90 L274,90 Q292,90 300,105 L320,145 L454,145 Q460,145 460,155 L460,185 Q460,200 445,200 L35,200 Q20,200 20,185 Z',
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCarBody', x: 260, y: 197.5, z: 0 },
			{ id: 'grille', part: 'realCarGrille', x: 46, y: 189, z: 3, cue: true },
			{ id: 'cabin', part: 'realCarCabin', x: 266, y: 137, z: 1 },
			{ id: 'door', part: 'realCarDoor', x: 278.5, y: 194, z: 2 },
			{ id: 'front-bumper', part: 'realCarFrontBumper', x: 38, y: 214, z: 3 },
			{ id: 'rear-bumper', part: 'realCarRearBumper', x: 480, y: 215, z: 3 },
			{ id: 'back-lights', part: 'realCarBackLights', x: 482, y: 192, z: 3 },
			{ id: 'wheel-l', part: 'realCarWheelFront', x: 120, y: 208, z: 4 },
			{ id: 'wheel-r', part: 'realCarWheelRear', x: 390, y: 208, z: 4 }
		]
	},
	{
		id: 'fire-engine',
		name: 'Fire engine',
		width: 700,
		height: 320,
		groundY: 285,
		palette: palette('#E63946', '#FFF9EC'),
		
		chassisPath: 'M70,110 Q70,100 84,100 L470,100 Q530,100 530,150 L530,190 Q530,205 512,205 L86,205 Q70,205 70,190 Z',
		realistic: true,
		slots: [
			{ id: 'body', part: 'realFireBody', x: 355.5, y: 176, z: 0 },
			{ id: 'ladder', part: 'realFireLadder', x: 426.5, y: 125, z: 1, cue: true },
			{ id: 'windscreen', part: 'realFireWindscreen', x: 86, y: 141, z: 1 },
			{ id: 'door', part: 'realFireDoor', x: 155, y: 175, z: 2 },
			{ id: 'front-bumper', part: 'realFireFrontBumper', x: 42, y: 233, z: 3 },
			{ id: 'rear-bumper', part: 'realFireRearBumper', x: 663, y: 248, z: 3 },
			{ id: 'front-lights', part: 'realFireFrontLights', x: 115, y: 90, z: 4 },
			{ id: 'wheel-l', part: 'realFireWheelFront', x: 545, y: 249, z: 4 },
			{ id: 'wheel-r', part: 'realFireWheelRear', x: 145, y: 249, z: 4 }
		]
	},
	{
		id: 'bus',
		name: 'Bus',
		width: 760,
		height: 320,
		groundY: 285,
		palette: palette('#FFC94D', '#F2792B'),
		
		chassisPath: 'M40,120 Q40,100 64,100 L456,100 Q480,100 480,124 L480,182 Q480,200 462,200 L58,200 Q40,200 40,182 Z',
		realistic: true,
		slots: [
			{ id: 'body', part: 'realBusBody', x: 388, y: 176, z: 0 },
			{ id: 'wheel-l', part: 'realBusWheel', x: 165, y: 246, z: 4 },
			{ id: 'wheel-r', part: 'realBusWheel', x: 165, y: 246, z: 4, flip: true },
			{ id: 'special', part: 'realBusDestination', x: 684, y: 108, z: 1, cue: true },
			{ id: 'windscreen', part: 'realBusWindscreen', x: 681, y: 157, z: 1 },
			{ id: 'door', part: 'realBusDoor', x: 629, y: 184, z: 2 },
			{ id: 'front-bumper', part: 'realBusFrontBumper', x: 725, y: 238, z: 3 },
			{ id: 'rear-bumper', part: 'realBusRearBumper', x: 45, y: 244, z: 3 },
			{ id: 'front-lights', part: 'realBusFrontLights', x: 716, y: 212, z: 4 }
		]
	},
	{
		id: 'tractor',
		name: 'Tractor',
		width: 640,
		height: 330,
		groundY: 272,
		palette: palette('#59B85C', '#F4A261'),
		
		chassisPath: slabPath(640, 272, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realTractorBody', x: 322, y: 152, z: 0 },
			{ id: 'windscreen', part: 'realTractorWindscreen', x: 231, y: 97.5, z: 1 },
			{ id: 'beacon', part: 'realTractorBeacon', x: 305, y: 50, z: 1, cue: true },
			{ id: 'door', part: 'realTractorDoor', x: 287, y: 175, z: 2 },
			{ id: 'front-bumper', part: 'realTractorFrontWeight', x: 24, y: 226, z: 3 },
			{ id: 'rear-bumper', part: 'realTractorRearLinkage', x: 590, y: 244, z: 3 },
			{ id: 'front-lights', part: 'realTractorFrontLights', x: 53, y: 188, z: 4 },
			{ id: 'wheel-l', part: 'realTractorWheel', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realTractorWheel', x: 150, y: 236, z: 4, flip: true }
		]
	},
	{
		id: 'digger',
		name: 'Digger',
		width: 700,
		height: 360,
		groundY: 325,
		palette: palette('#F4A261', '#D9773A'),
		
		chassisPath: 'M60,180 Q60,160 86,160 L300,160 L330,180 L330,210 L60,210 Z',
		realistic: true,
		slots: [
			{ id: 'body', part: 'realDiggerHouse', x: 225, y: 171, z: 0 },
			{ id: 'track', part: 'realDiggerTracks', x: 236, y: 283, z: 4 },
			{ id: 'bucket', part: 'realDiggerBucket', x: 574, y: 261, z: 3, cue: true },
			{ id: 'windscreen', part: 'realDiggerWindscreen', x: 165.5, y: 144, z: 1 },
			{ id: 'counterweight', part: 'realDiggerCounterweight', x: 82, y: 213, z: 2 },
			{ id: 'engine-cover', part: 'realDiggerEngineCover', x: 306.5, y: 201, z: 2 },
			{ id: 'boom', part: 'realDiggerBoom', x: 434, y: 179, z: 3 },
			{ id: 'exhaust', part: 'realDiggerExhaust', x: 365, y: 152, z: 3 },
			{ id: 'beacon', part: 'realDiggerBeacon', x: 201, y: 92, z: 4 }
		]
	},
	{
		id: 'van',
		name: 'Panel van',
		width: 560,
		height: 260,
		groundY: 220,
		palette: palette('#5AA9E6', '#FFD166'),
		chassisPath: slabPath(560, 220, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realVanBody', x: 289, y: 125, z: 0 },
			{ id: 'windscreen', part: 'realVanWindscreen', x: 116, y: 95.5, z: 1 },
			{ id: 'side-glass', part: 'realVanSideGlass', x: 175, y: 97, z: 1 },
			{ id: 'door', part: 'realVanDoor', x: 284, y: 137, z: 2 },
			{ id: 'rear-doors', part: 'realVanRearDoors', x: 488, y: 133, z: 2 },
			{ id: 'bumpers', part: 'realVanBumpers', x: 289, y: 197, z: 3 },
			{ id: 'badge', part: 'realVanBadge', x: 405, y: 122, z: 3, cue: true },
			{ id: 'wheel-l', part: 'realVanWheelFront', x: 140, y: 188, z: 4 },
			{ id: 'wheel-r', part: 'realVanWheelRear', x: 420, y: 188, z: 4 }
		]
	}];


/** A dashed slab hint: a rounded body from x=30 to width-30, sitting on the ground line. */
function slabPath(width: number, groundY: number, height = 130, topInset = 0): string {
	const left = 30;
	const right = width - 30;
	const top = groundY - height - topInset;
	const r = 22;
	return `M${left + r},${top} L${right - r},${top} Q${right},${top} ${right},${top + r} L${right},${groundY} L${left},${groundY} L${left},${top + r} Q${left},${top} ${left + r},${top} Z`;
}


VEHICLES.push(
	{
		id: 'police-car',
		name: 'Police car',
		width: 660,
		height: 300,
		groundY: 272,
		palette: palette('#F4F6FA', '#2C5AA0'),
		
		chassisPath: slabPath(660, 272, 140),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realPoliceCarBody', x: 319, y: 179, z: 0 },
			{ id: 'light-bar', part: 'realPoliceCarLightBar', x: 338, y: 111, z: 1, cue: true },
			{ id: 'windscreen', part: 'realPoliceCarWindows', x: 323, y: 155, z: 1 },
			{ id: 'door', part: 'realPoliceCarDoor', x: 306, y: 214, z: 2 },
			{ id: 'front-bumper', part: 'realPoliceCarFrontBumper', x: 29, y: 230, z: 3 },
			{ id: 'rear-bumper', part: 'realPoliceCarRearBumper', x: 614, y: 247, z: 3 },
			{ id: 'front-lights', part: 'realPoliceCarFrontLights', x: 62, y: 218, z: 4 },
			{ id: 'wheel-l', part: 'realPoliceCarWheelFront', x: 140, y: 240, z: 4 },
			{ id: 'wheel-r', part: 'realPoliceCarWheelRear', x: 500, y: 240, z: 4 }
		]
	},
	{
		id: 'taxi',
		name: 'Taxi',
		width: 660,
		height: 300,
		groundY: 272,
		palette: palette('#FFC94D', '#2B2D42'),
		chassisPath: slabPath(660, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realTaxiBody', x: 325, y: 162, z: 0 },
			{ id: 'windscreen', part: 'realTaxiWindscreen', x: 255.5, y: 144, z: 1 },
			{ id: 'rear-windows', part: 'realTaxiRearWindows', x: 386.5, y: 144, z: 1 },
			{ id: 'front-door', part: 'realTaxiFrontDoor', x: 267, y: 213, z: 2 },
			{ id: 'rear-door', part: 'realTaxiRearDoor', x: 398, y: 213, z: 2 },
			{ id: 'bumpers', part: 'realTaxiBumpers', x: 325, y: 231, z: 3 },
			{ id: 'sign', part: 'realTaxiRoofSign', x: 328, y: 92, z: 3, cue: true },
			{ id: 'wheel-l', part: 'realTaxiWheelFront', x: 140, y: 240, z: 4 },
			{ id: 'wheel-r', part: 'realTaxiWheelRear', x: 500, y: 240, z: 4, flip: true }
		]
	},
	{
		id: 'limousine',
		name: 'Limousine',
		width: 820,
		height: 300,
		groundY: 272,
		palette: palette('#2E2B3A', '#C9A227'),
		
		chassisPath: slabPath(820, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realLimousineBody', x: 422, y: 187, z: 0 },
			{ id: 'windscreen', part: 'realLimousineWindscreen', x: 299, y: 147, z: 1 },
			{ id: 'middle-windows', part: 'realLimousineMiddleWindows', x: 428, y: 147, z: 1, cue: true },
			{ id: 'rear-door', part: 'realLimousineRearDoor', x: 560, y: 212, z: 2 },
			{ id: 'front-bumper', part: 'realLimousineFrontBumper', x: 39, y: 235, z: 3 },
			{ id: 'rear-bumper', part: 'realLimousineRearBumper', x: 805, y: 244, z: 3 },
			{ id: 'front-lights', part: 'realLimousineFrontLights', x: 66, y: 209, z: 4 },
			{ id: 'wheel-l', part: 'realLimousineWheelFront', x: 150, y: 240, z: 4 },
			{ id: 'wheel-r', part: 'realLimousineWheelRear', x: 650, y: 240, z: 4 }
		]
	},
	{
		id: 'race-car',
		name: 'Race car',
		width: 680,
		height: 280,
		groundY: 272,
		palette: palette('#E63946', '#FFFFFF'),
		
		chassisPath: slabPath(680, 272, 120),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realRaceCarBody', x: 338, y: 186, z: 0 },
			{ id: 'wing', part: 'realRaceCarWing', x: 605, y: 159, z: 3, cue: true },
			{ id: 'windscreen', part: 'realRaceCarWindscreen', x: 247, y: 173, z: 1 },
			{ id: 'door', part: 'realRaceCarDoor', x: 333, y: 220, z: 2 },
			{ id: 'intake', part: 'realRaceCarIntake', x: 422, y: 214, z: 2 },
			{ id: 'front-bumper', part: 'realRaceCarFrontBumper', x: 58, y: 241, z: 3 },
			{ id: 'rear-bumper', part: 'realRaceCarRearBumper', x: 616, y: 241, z: 3 },
			{ id: 'wheel-l', part: 'realRaceCarWheelFront', x: 140, y: 244, z: 4 },
			{ id: 'wheel-r', part: 'realRaceCarWheelRear', x: 520, y: 244, z: 4 }
		]
	},
	{
		id: 'ambulance',
		name: 'Ambulance',
		width: 720,
		height: 340,
		groundY: 272,
		palette: palette('#F7F9FC', '#E63946'),
		
		chassisPath: slabPath(720, 272, 160),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realAmbulanceBody', x: 352, y: 154, z: 0 },
			{ id: 'windscreen', part: 'realAmbulanceWindscreen', x: 145, y: 137, z: 1 },
			{ id: 'light-bar', part: 'realAmbulanceLightBar', x: 312, y: 48, z: 1, cue: true },
			{ id: 'door', part: 'realAmbulanceDoor', x: 464, y: 165, z: 2 },
			{ id: 'front-bumper', part: 'realAmbulanceFrontBumper', x: 27, y: 244, z: 3 },
			{ id: 'rear-bumper', part: 'realAmbulanceRearBumper', x: 677, y: 246, z: 3 },
			{ id: 'front-lights', part: 'realAmbulanceFrontLights', x: 52, y: 213, z: 4 },
			{ id: 'wheel-l', part: 'realAmbulanceWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realAmbulanceWheelRear', x: 580, y: 236, z: 4, flip: true }
		]
	},
	{
		id: 'camper',
		name: 'Camper',
		width: 720,
		height: 340,
		groundY: 272,
		palette: palette('#F2E8CF', '#A44A3F'),
		
		chassisPath: slabPath(720, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCamperBody', x: 355, y: 143, z: 0 },
			{ id: 'windscreen', part: 'realCamperWindscreen', x: 74, y: 151, z: 1 },
			{ id: 'side-window', part: 'realCamperSideWindow', x: 412, y: 147, z: 2 },
			{ id: 'door', part: 'realCamperDoor', x: 294, y: 214, z: 2 },
			{ id: 'awning', part: 'realCamperAwning', x: 464, y: 112, z: 3, cue: true },
			{ id: 'roof-rack', part: 'realCamperRoofRack', x: 370, y: 37, z: 3 },
			{ id: 'front-lights', part: 'realCamperFrontLights', x: 56, y: 216, z: 4 },
			{ id: 'wheel-l', part: 'realCamperWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realCamperWheelRear', x: 560, y: 236, z: 4 }
		]
	},
	{
		id: 'food-truck',
		name: 'Food truck',
		width: 720,
		height: 350,
		groundY: 272,
		palette: palette('#F4A261', '#2A9D8F'),
		
		chassisPath: slabPath(720, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realFoodTruckBody', x: 362, y: 154, z: 0 },
			{ id: 'windscreen', part: 'realFoodTruckWindscreen', x: 125, y: 145, z: 1 },
			{ id: 'door', part: 'realFoodTruckDoor', x: 294, y: 173, z: 2 },
			{ id: 'hatch', part: 'realFoodTruckHatch', x: 443, y: 175, z: 2 },
			{ id: 'menu', part: 'realFoodTruckMenu', x: 626, y: 144, z: 3, cue: true },
			{ id: 'front-bumper', part: 'realFoodTruckFrontBumper', x: 29, y: 247, z: 3 },
			{ id: 'front-lights', part: 'realFoodTruckFrontLights', x: 54, y: 235, z: 4 },
			{ id: 'wheel-l', part: 'realFoodTruckWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realFoodTruckWheelRear', x: 560, y: 236, z: 4 }
		]
	},
	{
		id: 'ice-cream-van',
		name: 'Ice-cream van',
		width: 700,
		height: 330,
		groundY: 272,
		palette: palette('#F7C8E0', '#6D597A'),
		
		chassisPath: slabPath(700, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realIceCreamVanBody', x: 343, y: 143, z: 0 },
			{ id: 'windscreen', part: 'realIceCreamVanWindscreen', x: 103, y: 141, z: 1 },
			{ id: 'door', part: 'realIceCreamVanDoor', x: 160, y: 207, z: 2 },
			{ id: 'hatch', part: 'realIceCreamVanHatch', x: 401, y: 178, z: 2 },
			{ id: 'cone', part: 'realIceCreamVanCone', x: 250, y: 64.5, z: 3, cue: true },
			{ id: 'menu', part: 'realIceCreamVanMenu', x: 555, y: 155, z: 3 },
			{ id: 'front-lights', part: 'realIceCreamVanFrontLights', x: 43, y: 241, z: 4 },
			{ id: 'wheel-l', part: 'realIceCreamVanWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realIceCreamVanWheelRear', x: 560, y: 236, z: 4 }
		]
	},
	{
		id: 'mini-bus',
		name: 'Mini bus',
		width: 640,
		height: 300,
		groundY: 265,
		palette: palette('#8AC6D1', '#1D3557'),
		
		chassisPath: slabPath(640, 265, 160),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMiniBusBody', x: 326.5, y: 173, z: 0 },
			{ id: 'wheel-l', part: 'realMiniBusWheel', x: 140, y: 228, z: 4 },
			{ id: 'wheel-r', part: 'realMiniBusWheel', x: 140, y: 228, z: 4, flip: true },
			{ id: 'special', part: 'realMiniBusDestination', x: 566, y: 106, z: 1, cue: true },
			{ id: 'windscreen', part: 'realMiniBusWindscreen', x: 566, y: 148, z: 1 },
			{ id: 'door', part: 'realMiniBusDoor', x: 517.5, y: 172, z: 2 },
			{ id: 'front-bumper', part: 'realMiniBusFrontBumper', x: 608, y: 228, z: 3 },
			{ id: 'rear-bumper', part: 'realMiniBusRearBumper', x: 42, y: 238, z: 3 },
			{ id: 'front-lights', part: 'realMiniBusFrontLights', x: 596, y: 202, z: 4 }
		]
	},
	{
		id: 'mail-van',
		name: 'Mail van',
		width: 700,
		height: 330,
		groundY: 272,
		palette: palette('#FFD166', '#1D3557'),
		
		chassisPath: slabPath(700, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMailVanBody', x: 350, y: 155, z: 0 },
			{ id: 'windscreen', part: 'realMailVanWindscreen', x: 151, y: 132, z: 1 },
			{ id: 'door', part: 'realMailVanDoor', x: 347, y: 170, z: 2 },
			{ id: 'mail-slot', part: 'realMailVanMailSlot', x: 470, y: 156, z: 2 },
			{ id: 'rear-door', part: 'realMailVanRearDoor', x: 632, y: 160, z: 3 },
			{ id: 'sign', part: 'realMailVanSign', x: 323, y: 59, z: 3, cue: true },
			{ id: 'front-lights', part: 'realMailVanFrontLights', x: 57, y: 224, z: 4 },
			{ id: 'wheel-l', part: 'realMailVanWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realMailVanWheelRear', x: 560, y: 236, z: 4 }
		]
	},
	{
		id: 'delivery-van',
		name: 'Delivery van',
		width: 720,
		height: 330,
		groundY: 272,
		palette: palette('#6A994E', '#F2E8CF'),
		
		chassisPath: slabPath(720, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realDeliveryVanBody', x: 362, y: 168, z: 0 },
			{ id: 'windscreen', part: 'realDeliveryVanWindscreen', x: 123, y: 146, z: 1 },
			{ id: 'door', part: 'realDeliveryVanDoor', x: 305, y: 170, z: 2 },
			{ id: 'rear-door', part: 'realDeliveryVanRearDoor', x: 641, y: 165, z: 3 },
			{ id: 'roundel', part: 'realDeliveryVanRoundel', x: 446, y: 140, z: 3, cue: true },
			{ id: 'front-bumper', part: 'realDeliveryVanFrontBumper', x: 30, y: 247, z: 3 },
			{ id: 'front-lights', part: 'realDeliveryVanFrontLights', x: 60, y: 226, z: 4 },
			{ id: 'wheel-l', part: 'realDeliveryVanWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realDeliveryVanWheelRear', x: 560, y: 236, z: 4 }
		]
	},
	{
		id: 'armoured-van',
		name: 'Armoured van',
		width: 720,
		height: 340,
		groundY: 272,
		palette: palette('#495057', '#CED4DA'),
		
		chassisPath: slabPath(720, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realArmouredVanBody', x: 363, y: 154, z: 0 },
			{ id: 'windscreen', part: 'realArmouredVanWindscreen', x: 121, y: 141, z: 1 },
			{ id: 'door', part: 'realArmouredVanDoor', x: 346, y: 165, z: 2 },
			{ id: 'rear-door', part: 'realArmouredVanRearDoor', x: 648, y: 167, z: 3 },
			{ id: 'hatch', part: 'realArmouredVanHatch', x: 450, y: 49, z: 3, cue: true },
			{ id: 'side-board', part: 'realArmouredVanSideBoard', x: 358, y: 255, z: 3 },
			{ id: 'front-lights', part: 'realArmouredVanFrontLights', x: 59, y: 223, z: 4 },
			{ id: 'wheel-l', part: 'realArmouredVanWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realArmouredVanWheelRear', x: 580, y: 236, z: 4 }
		]
	},
	{
		id: 'pickup',
		name: 'Pickup',
		width: 700,
		height: 330,
		groundY: 272,
		palette: palette('#BC4749', '#F2E8CF'),
		
		chassisPath: slabPath(700, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realPickupBody', x: 351, y: 188, z: 0 },
			{ id: 'windscreen', part: 'realPickupWindscreen', x: 232.5, y: 145, z: 1 },
			{ id: 'door-glass', part: 'realPickupDoorGlass', x: 288, y: 142, z: 2 },
			{ id: 'quarter-glass', part: 'realPickupQuarterGlass', x: 325.5, y: 142, z: 2 },
			{ id: 'bed', part: 'realPickupBed', x: 501, y: 172, z: 3, cue: true },
			{ id: 'tailgate', part: 'realPickupTailgate', x: 665, y: 201, z: 4 },
			{ id: 'front-lights', part: 'realPickupFrontLights', x: 54, y: 206, z: 4 },
			{ id: 'wheel-l', part: 'realPickupWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realPickupWheelRear', x: 560, y: 236, z: 4 }
		]
	},
	{
		id: 'school-bus',
		name: 'School bus',
		width: 760,
		height: 320,
		groundY: 285,
		palette: palette('#FFC94D', '#3A271B'),
		
		chassisPath: slabPath(760, 285, 160),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realSchoolBusBody', x: 388, y: 176, z: 0 },
			{ id: 'wheel-l', part: 'realSchoolBusWheel', x: 165, y: 246, z: 4 },
			{ id: 'wheel-r', part: 'realSchoolBusWheel', x: 165, y: 246, z: 4, flip: true },
			{ id: 'special', part: 'realSchoolBusStopSign', x: 165, y: 164, z: 2, cue: true },
			{ id: 'windscreen', part: 'realSchoolBusWindscreen', x: 681, y: 157, z: 1 },
			{ id: 'door', part: 'realSchoolBusDoor', x: 629, y: 184, z: 2 },
			{ id: 'front-bumper', part: 'realSchoolBusFrontBumper', x: 725, y: 238, z: 3 },
			{ id: 'rear-bumper', part: 'realSchoolBusRearBumper', x: 45, y: 244, z: 3 },
			{ id: 'front-lights', part: 'realSchoolBusFrontLights', x: 716, y: 212, z: 4 }
		]
	},
	{
		id: 'tram',
		name: 'Tram',
		width: 820,
		height: 380,
		groundY: 272,
		palette: palette('#EF476F', '#FFD166'),
		
		chassisPath: slabPath(820, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realTramBody', x: 423, y: 141, z: 0 },
			{ id: 'pantograph', part: 'realTramPantograph', x: 407, y: 56, z: 1, cue: true },
			{ id: 'windscreen', part: 'realTramWindows', x: 412, y: 144, z: 1 },
			{ id: 'door', part: 'realTramDoor', x: 636, y: 175, z: 2 },
			{ id: 'front-bumper', part: 'realTramFrontBumper', x: 770, y: 245, z: 3 },
			{ id: 'rear-bumper', part: 'realTramRearBumper', x: 80, y: 245, z: 3 },
			{ id: 'front-lights', part: 'realTramFrontLights', x: 745, y: 215, z: 4 },
			{ id: 'wheel-l', part: 'realTramWheelFront', x: 640, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realTramWheelRear', x: 160, y: 236, z: 4 }
		]
	},
	{
		id: 'milk-tanker',
		name: 'Milk tanker',
		width: 760,
		height: 340,
		groundY: 272,
		palette: palette('#F7F9FC', '#457B9D'),
		
		chassisPath: slabPath(760, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMilkTankerBody', x: 370, y: 170, z: 0 },
			{ id: 'windscreen', part: 'realMilkTankerWindscreen', x: 86, y: 146, z: 1 },
			{ id: 'door-glass', part: 'realMilkTankerDoorGlass', x: 173, y: 148, z: 2 },
			{ id: 'door', part: 'realMilkTankerDoor', x: 124, y: 215, z: 2 },
			{ id: 'tank', part: 'realMilkTankerTank', x: 459, y: 176, z: 3, cue: true },
			{ id: 'hatch', part: 'realMilkTankerHatch', x: 350, y: 97, z: 3 },
			{ id: 'front-lights', part: 'realMilkTankerFrontLights', x: 38, y: 242, z: 4 },
			{ id: 'wheel-l', part: 'realMilkTankerWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realMilkTankerWheelRear', x: 600, y: 236, z: 4 }
		]
	},
	{
		id: 'fuel-tanker',
		name: 'Fuel tanker',
		width: 900,
		height: 360,
		groundY: 272,
		palette: palette('#E4EBF2', '#1F3448'),
		
		chassisPath: slabPath(900, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realFuelTankerBody', x: 446, y: 191, z: 0 },
			{ id: 'windscreen', part: 'realFuelTankerWindscreen', x: 78, y: 153, z: 1 },
			{ id: 'door-glass', part: 'realFuelTankerDoorGlass', x: 155, y: 148, z: 2 },
			{ id: 'door', part: 'realFuelTankerDoor', x: 152, y: 218, z: 2 },
			{ id: 'tank', part: 'realFuelTankerTank', x: 521, y: 193, z: 3, cue: true },
			{ id: 'hatches', part: 'realFuelTankerHatches', x: 492.5, y: 136, z: 3 },
			{ id: 'front-lights', part: 'realFuelTankerFrontLights', x: 40, y: 240, z: 4 },
			{ id: 'wheel-l', part: 'realFuelTankerWheelFront', x: 160, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realFuelTankerWheelRear', x: 760, y: 236, z: 4 }
		]
	},
	{
		id: 'tow-truck',
		name: 'Tow truck',
		width: 780,
		height: 390,
		groundY: 272,
		palette: palette('#457B9D', '#E9C46A'),
		
		chassisPath: slabPath(780, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realTowTruckBody', x: 383, y: 163, z: 0 },
			{ id: 'windscreen', part: 'realTowTruckWindscreen', x: 82, y: 150, z: 1 },
			{ id: 'side-window', part: 'realTowTruckSideWindow', x: 156, y: 148, z: 2 },
			{ id: 'door', part: 'realTowTruckDoor', x: 156, y: 215, z: 2 },
			{ id: 'locker', part: 'realTowTruckLocker', x: 432, y: 212, z: 3 },
			{ id: 'boom', part: 'realTowTruckBoom', x: 496, y: 119, z: 3, cue: true },
			{ id: 'front-lights', part: 'realTowTruckFrontLights', x: 48, y: 228, z: 4 },
			{ id: 'wheel-l', part: 'realTowTruckWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realTowTruckWheelRear', x: 600, y: 236, z: 4 }
		]
	},
	{
		id: 'crane-truck',
		name: 'Crane truck',
		width: 820,
		height: 300,
		groundY: 272,
		palette: palette('#E76F51', '#264653'),
		
		chassisPath: slabPath(820, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCraneTruckBody', x: 395, y: 151, z: 0 },
			{ id: 'windscreen', part: 'realCraneTruckWindows', x: 116, y: 152.5, z: 1 },
			{ id: 'door', part: 'realCraneTruckDoor', x: 159, y: 220, z: 2 },
			{ id: 'crane-boom', part: 'realCraneTruckBoom', x: 611.5, y: 114.5, z: 3, cue: true },
			{ id: 'front-bumper', part: 'realCraneTruckFrontBumper', x: 34, y: 227, z: 3 },
			{ id: 'rear-outrigger', part: 'realCraneTruckRearOutrigger', x: 706, y: 257, z: 3 },
			{ id: 'front-lights', part: 'realCraneTruckFrontLights', x: 46, y: 227, z: 4 },
			{ id: 'wheel-l', part: 'realCraneTruckWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realCraneTruckWheelRear', x: 620, y: 236, z: 4 }
		]
	},
	{
		id: 'cement-mixer',
		name: 'Cement mixer',
		width: 740,
		height: 380,
		groundY: 272,
		palette: palette('#F4A261', '#264653'),
		
		chassisPath: slabPath(740, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCementMixerBody', x: 352, y: 157, z: 0 },
			{ id: 'windscreen', part: 'realCementMixerWindows', x: 114, y: 131, z: 1 },
			{ id: 'door', part: 'realCementMixerDoor', x: 117, y: 207, z: 2 },
			{ id: 'mixer-drum', part: 'realCementMixerDrum', x: 398, y: 152, z: 3, cue: true },
			{ id: 'front-bumper', part: 'realCementMixerFrontBumper', x: 34, y: 216, z: 3 },
			{ id: 'discharge-chute', part: 'realCementMixerChute', x: 590, y: 219.5, z: 3 },
			{ id: 'front-lights', part: 'realCementMixerFrontLights', x: 48, y: 213, z: 4 },
			{ id: 'wheel-l', part: 'realCementMixerWheelFront', x: 140, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realCementMixerWheelRear', x: 500, y: 236, z: 4 }
		]
	},
	{
		id: 'garbage-truck',
		name: 'Garbage truck',
		width: 760,
		height: 330,
		groundY: 272,
		palette: palette('#2A9D8F', '#264653'),
		
		chassisPath: slabPath(760, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realGarbageTruckBody', x: 382, y: 157, z: 0 },
			{ id: 'hopper', part: 'realGarbageTruckHopper', x: 696, y: 152, z: 1, cue: true },
			{ id: 'windscreen', part: 'realGarbageTruckWindscreen', x: 112, y: 128, z: 1 },
			{ id: 'door', part: 'realGarbageTruckDoor', x: 157, y: 208, z: 2 },
			{ id: 'front-bumper', part: 'realGarbageTruckFrontBumper', x: 62, y: 246, z: 3 },
			{ id: 'rear-bumper', part: 'realGarbageTruckRearBumper', x: 708, y: 256, z: 3 },
			{ id: 'front-lights', part: 'realGarbageTruckFrontLights', x: 40, y: 212, z: 4 },
			{ id: 'wheel-l', part: 'realGarbageTruckWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realGarbageTruckWheelRear', x: 600, y: 236, z: 4 }
		]
	},
	{
		id: 'flatbed-lorry',
		name: 'Flatbed lorry',
		width: 780,
		height: 340,
		groundY: 272,
		palette: palette('#6D597A', '#E9C46A'),
		
		chassisPath: slabPath(780, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realFlatbedLorryBody', x: 390, y: 189, z: 0 },
			{ id: 'flatbed', part: 'realFlatbedLorryDeckLoad', x: 479, y: 174, z: 1, cue: true },
			{ id: 'windscreen', part: 'realFlatbedLorryWindscreen', x: 127, y: 181, z: 1 },
			{ id: 'door', part: 'realFlatbedLorryDoor', x: 165, y: 225, z: 2 },
			{ id: 'front-bumper', part: 'realFlatbedLorryFrontBumper', x: 69, y: 253, z: 3 },
			{ id: 'rear-bumper', part: 'realFlatbedLorryRearBumper', x: 743, y: 256, z: 3 },
			{ id: 'front-lights', part: 'realFlatbedLorryFrontLights', x: 84, y: 227, z: 4 },
			{ id: 'wheel-l', part: 'realFlatbedLorryWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realFlatbedLorryWheelRear', x: 600, y: 236, z: 4 }
		]
	},
	{
		id: 'log-truck',
		name: 'Log truck',
		width: 800,
		height: 380,
		groundY: 272,
		palette: palette('#8B5E34', '#6B4226'),
		
		chassisPath: slabPath(800, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realLogTruckBody', x: 400, y: 164, z: 0 },
			{ id: 'log-stack', part: 'realLogTruckLogStack', x: 519, y: 125, z: 1, cue: true },
			{ id: 'windscreen', part: 'realLogTruckWindscreen', x: 134, y: 148, z: 1 },
			{ id: 'door', part: 'realLogTruckDoor', x: 180, y: 205, z: 2 },
			{ id: 'front-bumper', part: 'realLogTruckFrontBumper', x: 49, y: 245, z: 3 },
			{ id: 'rear-bumper', part: 'realLogTruckRearBumper', x: 768, y: 255, z: 3 },
			{ id: 'front-lights', part: 'realLogTruckFrontLights', x: 54, y: 214, z: 4 },
			{ id: 'wheel-l', part: 'realLogTruckWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realLogTruckWheelRear', x: 640, y: 236, z: 4 }
		]
	},
	{
		id: 'car-transporter',
		name: 'Car transporter',
		width: 860,
		height: 340,
		groundY: 272,
		palette: palette('#577590', '#F9C74F'),
		
		chassisPath: slabPath(860, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realCarTransporterBody', x: 428, y: 162.5, z: 0 },
			{ id: 'top-deck', part: 'realCarTransporterTopDeck', x: 483, y: 81.5, z: 1, cue: true },
			{ id: 'windscreen', part: 'realCarTransporterWindscreen', x: 105, y: 161, z: 1 },
			{ id: 'door', part: 'realCarTransporterDoor', x: 148, y: 215, z: 2 },
			{ id: 'front-bumper', part: 'realCarTransporterFrontBumper', x: 19, y: 250, z: 3 },
			{ id: 'rear-bumper', part: 'realCarTransporterRearBumper', x: 807, y: 256, z: 3 },
			{ id: 'front-lights', part: 'realCarTransporterFrontLights', x: 44, y: 220, z: 4 },
			{ id: 'wheel-l', part: 'realCarTransporterWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realCarTransporterWheelRear', x: 650, y: 236, z: 4 }
		]
	},
	{
		id: 'snow-plough',
		name: 'Snow plough',
		width: 780,
		height: 350,
		groundY: 272,
		palette: palette('#E9ECEF', '#1D3557'),
		
		chassisPath: slabPath(780, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realSnowPloughBody', x: 435, y: 178, z: 0 },
			{ id: 'windscreen', part: 'realSnowPloughWindows', x: 201, y: 146, z: 1 },
			{ id: 'door', part: 'realSnowPloughDoor', x: 237, y: 216, z: 2 },
			{ id: 'plough-blade', part: 'realSnowPloughPlough', x: 67, y: 172, z: 3, cue: true },
			{ id: 'front-bumper', part: 'realSnowPloughFrontBumper', x: 116, y: 234, z: 3 },
			{ id: 'rear-bumper', part: 'realSnowPloughRearBumper', x: 752, y: 244, z: 3 },
			{ id: 'front-lights', part: 'realSnowPloughFrontLights', x: 144, y: 192, z: 4 },
			{ id: 'wheel-l', part: 'realSnowPloughWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realSnowPloughWheelRear', x: 600, y: 236, z: 4 }
		]
	},
	{
		id: 'street-sweeper',
		name: 'Street sweeper',
		width: 760,
		height: 350,
		groundY: 272,
		palette: palette('#90BE6D', '#2B2D42'),
		
		chassisPath: slabPath(760, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realStreetSweeperBody', x: 368, y: 175, z: 0 },
			{ id: 'windscreen', part: 'realStreetSweeperWindows', x: 120, y: 132, z: 1 },
			{ id: 'door', part: 'realStreetSweeperDoor', x: 163, y: 204, z: 2 },
			{ id: 'nozzle-bar', part: 'realStreetSweeperNozzle', x: 325, y: 249, z: 3, cue: true },
			{ id: 'front-bumper', part: 'realStreetSweeperFrontBumper', x: 26, y: 237, z: 3 },
			{ id: 'rear-bumper', part: 'realStreetSweeperRearBumper', x: 703, y: 241, z: 3 },
			{ id: 'front-lights', part: 'realStreetSweeperFrontLights', x: 44, y: 202, z: 4 },
			{ id: 'wheel-l', part: 'realStreetSweeperWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realStreetSweeperWheelRear', x: 600, y: 236, z: 4 }
		]
	},
	{
		id: 'road-roller',
		name: 'Road roller',
		width: 680,
		height: 340,
		groundY: 272,
		palette: palette('#F9C74F', '#2B2D42'),
		
		chassisPath: slabPath(680, 272, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realRoadRollerBody', x: 391, y: 139, z: 0 },
			{ id: 'windscreen', part: 'realRoadRollerWindows', x: 259, y: 128, z: 1 },
			{ id: 'door', part: 'realRoadRollerDoor', x: 288, y: 184, z: 2 },
			{ id: 'water-tank', part: 'realRoadRollerTank', x: 486, y: 121, z: 3, cue: true },
			{ id: 'beacon', part: 'realRoadRollerBeacon', x: 306, y: 74, z: 3 },
			{ id: 'exhaust', part: 'realRoadRollerExhaust', x: 379, y: 118, z: 3 },
			{ id: 'front-lights', part: 'realRoadRollerFrontLights', x: 194, y: 177, z: 4 },
			{ id: 'wheel-l', part: 'realRoadRollerDrumFront', x: 152, y: 220, z: 4 },
			{ id: 'wheel-r', part: 'realRoadRollerDrumRear', x: 556, y: 228, z: 4 }
		]
	},
	{
		id: 'forklift',
		name: 'Forklift',
		width: 640,
		height: 340,
		groundY: 272,
		palette: palette('#F4A261', '#2B2D42'),
		
		chassisPath: slabPath(640, 272, 150),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realForkliftBody', x: 316, y: 147, z: 0 },
			{ id: 'windscreen', part: 'realForkliftWindows', x: 233, y: 111, z: 1 },
			{ id: 'canopy', part: 'realForkliftCanopy', x: 326, y: 68, z: 2 },
			{ id: 'lift-mast', part: 'realForkliftMast', x: 122, y: 123, z: 3, cue: true },
			{ id: 'pallet-forks', part: 'realForkliftForks', x: 62, y: 217, z: 3 },
			{ id: 'rear-lights', part: 'realForkliftRearLights', x: 524, y: 218, z: 3 },
			{ id: 'front-lights', part: 'realForkliftFrontLights', x: 208, y: 218, z: 4 },
			{ id: 'wheel-l', part: 'realForkliftWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realForkliftWheelRear', x: 480, y: 236, z: 4 }
		]
	},
	{
		id: 'bulldozer',
		name: 'Bulldozer',
		width: 720,
		height: 340,
		groundY: 272,
		palette: palette('#E9C46A', '#6B6B6B'),
		
		chassisPath: slabPath(720, 272, 190),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realBulldozerBody', x: 440, y: 161, z: 0 },
			{ id: 'track', part: 'realBulldozerTracks', x: 284, y: 236, z: 4 },
			{ id: 'blade', part: 'realBulldozerBlade', x: 93, y: 218, z: 3, cue: true },
			{ id: 'windscreen', part: 'realBulldozerWindows', x: 280, y: 102, z: 1 },
			{ id: 'door', part: 'realBulldozerDoor', x: 303, y: 148, z: 2 },
			{ id: 'beacon', part: 'realBulldozerBeacon', x: 322, y: 64, z: 3 },
			{ id: 'exhaust', part: 'realBulldozerExhaust', x: 480, y: 114, z: 3 },
			{ id: 'front-lights', part: 'realBulldozerFrontLights', x: 208, y: 166, z: 4 },
			{ id: 'tail-lights', part: 'realBulldozerTailLights', x: 560, y: 186, z: 4 }
		]
	},
	{
		id: 'monster-truck',
		name: 'Monster truck',
		width: 720,
		height: 320,
		groundY: 291,
		palette: palette('#8338EC', '#FFBE0B'),
		
		chassisPath: slabPath(720, 291, 200),
		realistic: true,
		slots: [
			{ id: 'body', part: 'realMonsterTruckBody', x: 362, y: 170, z: 0 },
			{ id: 'roll-bar', part: 'realMonsterTruckRollBar', x: 460, y: 95, z: 1, cue: true },
			{ id: 'windscreen', part: 'realMonsterTruckWindscreen', x: 275, y: 100, z: 1 },
			{ id: 'door', part: 'realMonsterTruckDoor', x: 290, y: 156, z: 2 },
			{ id: 'front-bumper', part: 'realMonsterTruckFrontBumper', x: 46, y: 176, z: 3 },
			{ id: 'rear-bumper', part: 'realMonsterTruckRearBumper', x: 675, y: 174, z: 3 },
			{ id: 'far-wheels', part: 'realMonsterTruckFarWheels', x: 402, y: 236, z: -1 },
			{ id: 'wheel-l', part: 'realMonsterTruckWheelFront', x: 150, y: 236, z: 4 },
			{ id: 'wheel-r', part: 'realMonsterTruckWheelRear', x: 560, y: 236, z: 4 }
		]
	},
);

VEHICLES.push(...FLEET);

export const FIRST_VEHICLE_ID = 'car';

export function getVehicle(id: string): Vehicle {
	return VEHICLES.find((vehicle) => vehicle.id === id) ?? VEHICLES[0];
}

/** Pick any vehicle that is neither the one just shown nor the one before it, when possible. */
export function nextVehicleId(currentId: string, previousId: string | null): string {
	const fresh = VEHICLES.filter((v) => v.id !== currentId && v.id !== previousId);
	const pool = fresh.length > 0 ? fresh : VEHICLES.filter((v) => v.id !== currentId);
	const chosen = pool.length > 0 ? pool : VEHICLES;
	return chosen[Math.floor(Math.random() * chosen.length)].id;
}
