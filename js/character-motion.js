'use strict';

globalThis.ArchivistMotion = (() => {
  const walk = { duration: 1.05, stride: 70, lift: 26, stance: 0.62, lean: 0.034, armSwing: 0.36, elbow: 0.24, rise: 3.1 };
  const hurry = { duration: 0.80, stride: 77, lift: 31, stance: 0.57, lean: 0.101, armSwing: 0.47, elbow: 0.41, rise: 2.9 };
  const cycle = phase => ((phase % 1) + 1) % 1;
  const blend = (a, b, amount) => a + (b - a) * amount;

  function gait(amount) {
    return Object.fromEntries(Object.keys(walk).map(key => [key, blend(walk[key], hurry[key], amount)]));
  }

  // In character pixels, a planted foot moves back at a steady rate during stance.
  function footPose(phase, spec, ground, amount = 1, restX = 0) {
    const p = cycle(phase);
    const planted = p < spec.stance;
    const u = planted ? p / spec.stance : (p - spec.stance) / (1 - spec.stance);
    const swing = u * u * (3 - 2 * u);
    const x = spec.stride * (planted ? 1 - 2 * u : 2 * swing - 1);
    const lift = planted ? 0 : spec.lift * Math.sin(Math.PI * u) ** 1.25;
    const pitch = amount * (planted
      ? -0.16 * Math.max(0, 1 - 5 * u) + 0.26 * Math.max(0, (u - 0.70) / 0.30)
      : 0.26 * Math.cos(Math.PI * u) + 0.10 * u);
    const sole = Math.max(-13 * Math.sin(pitch) + 38 * Math.cos(pitch), 48 * Math.sin(pitch) + 34 * Math.cos(pitch));
    return { x: blend(restX, x, amount), y: ground - lift * amount - sole, pitch };
  }

  function knee(hipX, foot) {
    const thigh = 89;
    const shin = 94;
    const dx = foot.x - hipX;
    const dy = foot.y;
    const distance = Math.hypot(dx, dy);
    const along = (thigh ** 2 - shin ** 2 + distance ** 2) / (2 * distance);
    const bend = Math.sqrt(Math.max(0, thigh ** 2 - along ** 2));
    return { x: hipX + (dx * along + dy * bend) / distance, y: (dy * along - dx * bend) / distance };
  }

  return { walk, hurry, cycle, gait, footPose, knee };
})();
