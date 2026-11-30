import { describe, expect, it, vi } from 'vitest';
import { JOB_SOUNDS, TONES, VOICES, createAudioBus } from '#lib/game/audio';
import { JOB_KINDS } from '#lib/game/jobs';

function fakeContext() {
	const osc = {
		type: 'sine',
		frequency: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() },
		connect: vi.fn(),
		start: vi.fn(),
		stop: vi.fn()
	};
	const gain = {
		gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() },
		connect: vi.fn()
	};
	const ctx = {
		currentTime: 0,
		state: 'running',
		destination: {},
		createOscillator: () => osc,
		createGain: () => gain,
		createBufferSource: () => ({ buffer: null, connect: vi.fn(), start: vi.fn(), stop: vi.fn() }),
		createBuffer: () => ({ getChannelData: () => new Float32Array(64) }),
		createBiquadFilter: () => ({ type: 'lowpass', frequency: { setValueAtTime: vi.fn() }, connect: vi.fn() }),
		resume: vi.fn(),
		close: vi.fn()
	} as unknown as AudioContext;
	return { ctx, osc };
}

describe('audio', () => {
	it('uses a rising two-note completion chime', () => {
		expect(TONES.completeB).toBeGreaterThan(TONES.completeA);
	});

	it('plays a rising fanfare for a milestone', () => {
		expect(TONES.milestoneB).toBeGreaterThan(TONES.milestoneA);
		expect(TONES.milestoneC).toBeGreaterThan(TONES.milestoneB);
		expect(TONES.milestoneD).toBeGreaterThan(TONES.milestoneC);
		const { ctx } = fakeContext();
		const bus = createAudioBus(ctx);
		expect(() => bus.milestone()).not.toThrow();
	});

	it('keeps the fanfare clear of the completion chime', () => {
		// completeBuild plays both in the same tick, so a repeated pitch would flam.
		const fanfare = [
			TONES.milestoneA,
			TONES.milestoneB,
			TONES.milestoneC,
			TONES.milestoneD
		];
		const chime = [TONES.completeA, TONES.completeB, TONES.completeC];
		expect(new Set(fanfare).size).toBe(fanfare.length);
		expect(new Set([...fanfare, ...chime]).size).toBe(fanfare.length + chime.length);
	});

	it('ramps the engine upward', () => {
		expect(TONES.engineTo).toBeGreaterThan(TONES.engineFrom);
	});

	it('thumps two low, distinct rotor pulses', () => {
		expect(TONES.rotorA).toBeLessThan(200);
		expect(TONES.rotorB).toBeLessThan(200);
		expect(TONES.rotorA).not.toBe(TONES.rotorB);
		expect(() => createAudioBus(undefined).rotor()).not.toThrow();
	});

	it('does nothing without an AudioContext', () => {
		const bus = createAudioBus(undefined);
		expect(() => {
			bus.unlock();
			bus.pick();
			bus.snap();
			bus.complete();
			bus.engine();
			bus.voice('car');
			bus.job('dig');
		}).not.toThrow();
	});

	it('respects mute', () => {
		const { ctx, osc } = fakeContext();
		const bus = createAudioBus(ctx);
		bus.setMuted(true);
		bus.pick();
		expect(osc.start).not.toHaveBeenCalled();
	});

	it('plays a tone when unmuted', () => {
		const { ctx, osc } = fakeContext();
		const bus = createAudioBus(ctx);
		bus.pick();
		expect(osc.start).toHaveBeenCalled();
	});

	it('has a sound for every job kind', () => {
		for (const job of JOB_KINDS) {
			expect(JOB_SOUNDS[job]).toBeDefined();
			expect(JOB_SOUNDS[job].notes.length + (JOB_SOUNDS[job].noise ? 1 : 0)).toBeGreaterThan(0);
		}
	});

	it('winds the airlift whine inside the reduced beat', () => {
		const winch = JOB_SOUNDS.airlift.notes.find(
			(note) => note.endFrequency !== undefined && note.endFrequency > note.frequency
		);
		expect(winch, 'no rising winch tone').toBeDefined();
		// Reduced motion hands off at half of the 3 s work beat, so the whine starts before 1.2 s.
		expect(winch!.at).toBeLessThan(1200);
	});

	it('gives every family a distinct voice and mutes it with the rest', () => {
		const families = ['car', 'truck', 'bus', 'farm', 'works', 'emergency', 'rail'] as const;
		for (const family of families) expect(VOICES[family].length).toBeGreaterThan(0);
		expect(new Set(families.map((family) => VOICES[family][0].frequency)).size).toBe(7);
		expect(VOICES.emergency.some((note) => note.endFrequency !== undefined)).toBe(true);

		const { ctx } = fakeContext();
		const bus = createAudioBus(ctx);
		bus.setMuted(true);
		expect(() => bus.voice('emergency')).not.toThrow();
	});

	it('cancels scheduled notes when muted, closed or replaced', () => {
		vi.useFakeTimers();
		const { ctx, osc } = fakeContext();
		const bus = createAudioBus(ctx);

		bus.voice('emergency');
		bus.setMuted(true);
		vi.runAllTimers();
		expect(osc.start).not.toHaveBeenCalled();

		bus.setMuted(false);
		bus.voice('rail');
		bus.close();
		vi.runAllTimers();
		expect(osc.start).not.toHaveBeenCalled();

		vi.useRealTimers();
	});
});
