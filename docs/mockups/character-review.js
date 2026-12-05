'use strict';

const atlas = new Image();
const sprites = [
  ['head', 260, 260], ['hat', 190, 220], ['softFace', 260, 220], ['farBrim', 230, 110],
  ['coat', 320, 470], ['lining', 320, 470], ['leg', 126, 250], ['thigh', 126, 250],
  ['shin', 126, 250], ['boot', 126, 250], ['upperArm', 90, 126], ['forearm', 100, 140],
  ['grip', 100, 140], ['case', 200, 170], ['scarf', 230, 100], ['attendant', 200, 214],
  ['attendant-study', 200, 214], ['attendantEyes', 80, 24], ['harrow', 200, 220], ['harrow-study', 200, 220],
  ['harrowEyes', 80, 24], ['attendantBody', 260, 260], ['harrowBody', 240, 480],
  ['softNeck', 260, 260], ['attendantNeck', 200, 214], ['harrowNeck', 200, 220],
];
const region = new Map(sprites.map(([name, width, height], index) => [name, [index % 6 * 340, Math.floor(index / 6) * 480, width, height]]));

function draw(ctx, name, x, y) {
  const [sx, sy, width, height] = region.get(name);
  ctx.drawImage(atlas, sx, sy, width, height, x, y, width, height);
}

function canvasContext(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, canvas.width / 2, canvas.height / 2);
  return ctx;
}

function arm(ctx, x, y, upperAngle, forearmAngle, carrying, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(upperAngle);
  ctx.save();
  ctx.translate(0, 104);
  ctx.rotate(forearmAngle);
  if (carrying) {
    ctx.save();
    ctx.translate(0, 102);
    ctx.rotate(-upperAngle - forearmAngle);
    ctx.scale(facing, 1);
    draw(ctx, 'case', -100, -16);
    ctx.restore();
  }
  draw(ctx, carrying ? 'grip' : 'forearm', -48, -6);
  ctx.restore();
  draw(ctx, 'upperArm', -45, -8);
  ctx.restore();
}

const motion = globalThis.ArchivistMotion;
const { cycle, footPose } = motion;
const gait = { purposeful: motion.walk, long: motion.hurry };

function leg(ctx, hipX, foot, hinged) {
  const dx = foot.x - hipX;
  const dy = foot.y;
  const distance = Math.hypot(dx, dy);
  const angle = (x, y) => Math.atan2(-x, y);
  if (!hinged) {
    ctx.save();
    ctx.translate(hipX, 0);
    ctx.rotate(angle(dx, dy));
    ctx.scale(1, distance / 183);
    draw(ctx, 'leg', -52, -12);
    ctx.restore();
    return [[hipX, 0], [foot.x, foot.y]];
  }

  const { x: kneeX, y: kneeY } = motion.knee(hipX, foot);
  ctx.save();
  ctx.translate(foot.x, foot.y);
  ctx.rotate(foot.pitch);
  draw(ctx, 'boot', -52, -195);
  ctx.restore();
  ctx.save();
  ctx.translate(kneeX, kneeY);
  ctx.rotate(angle(foot.x - kneeX, foot.y - kneeY));
  draw(ctx, 'shin', -52, -101);
  ctx.restore();
  ctx.save();
  ctx.translate(hipX, 0);
  ctx.rotate(angle(kneeX - hipX, kneeY));
  draw(ctx, 'thigh', -52, -12);
  ctx.restore();
  return [[hipX, 0], [kneeX, kneeY], [foot.x, foot.y]];
}

function markJoints(ctx, points, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  points.forEach(([x, y], i) => { if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
  ctx.stroke();
  for (const [x, y] of points) {
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function figure(ctx, { current = false, facing = 1, spec, phase = 0, hinged = true, ground = 205, joints = false }) {
  const swing = spec ? Math.cos(phase * Math.PI * 2) : 0;
  const lean = spec ? spec.lean : 0;
  const leftArmNear = facing < 0;
  const nearPhase = phase + (leftArmNear ? 0 : 0.5);
  const nearFoot = spec ? footPose(nearPhase, spec, ground) : { x: 7, y: 181, pitch: 0 };
  const farFoot = spec ? footPose(nearPhase + 0.5, spec, ground) : { x: -17, y: 177, pitch: 0 };
  const caseUpper = -0.05 + 0.072 * swing;
  const caseElbow = -(spec ? 0.09 + spec.lean : 0.06);
  const freeUpper = -swing * (spec?.armSwing ?? 0) + 0.06;
  const freeElbow = -(spec?.elbow ?? 0.32) - Math.max(0, swing) * 0.23;

  ctx.save();
  ctx.rotate(lean);
  ctx.filter = 'brightness(0.70)';
  arm(ctx, -20, -231, leftArmNear ? freeUpper : caseUpper, leftArmNear ? freeElbow : caseElbow, !leftArmNear, facing);
  ctx.restore();
  if (!current) draw(ctx, 'lining', -150, -300);
  ctx.save();
  ctx.filter = 'brightness(0.73)';
  const farJoints = leg(ctx, -7, farFoot, !current && hinged);
  ctx.restore();
  const nearJoints = leg(ctx, 4, nearFoot, !current && hinged);

  ctx.save();
  ctx.rotate(lean);
  ctx.save();
  ctx.translate(11, -257);
  ctx.rotate(-lean * 0.62);
  if (current) {
    draw(ctx, 'head', -110, -250);
    draw(ctx, 'hat', -80, -392);
  } else {
    draw(ctx, 'softNeck', -110, -250);
  }
  ctx.restore();
  ctx.save();
  if (!current) ctx.scale(1.09, 1);
  draw(ctx, 'coat', -150, -300);
  ctx.restore();
  ctx.save();
  ctx.translate(-10, -248);
  ctx.rotate(0.16 * swing + (spec ? 0.12 : 0));
  draw(ctx, 'scarf', -206, -18);
  ctx.restore();
  if (!current) {
    ctx.save();
    ctx.translate(11, -257);
    ctx.rotate(-lean * 0.62);
    draw(ctx, 'farBrim', -110, -250);
    draw(ctx, 'softFace', -110, -250);
    draw(ctx, 'hat', -80, -370);
    ctx.restore();
  }
  arm(ctx, 24, -231, leftArmNear ? caseUpper : freeUpper, leftArmNear ? caseElbow : freeElbow, leftArmNear, facing);
  ctx.restore();
  if (joints) {
    markJoints(ctx, farJoints, '#91bed6');
    markJoints(ctx, nearJoints, '#f5c06f');
  }
}

function portrait(canvas) {
  const ctx = canvasContext(canvas);
  const facing = canvas.dataset.portrait === 'left' ? -1 : 1;
  ctx.translate(facing === 1 ? 152 : 168, 404);
  ctx.scale(0.60 * facing, 0.60);
  figure(ctx, { current: canvas.dataset.portrait === 'current', facing });
}

function staffPortrait(canvas) {
  const ctx = canvasContext(canvas);
  const name = canvas.dataset.staff;
  const attendant = name.startsWith('attendant');
  const study = name.endsWith('study');
  ctx.translate(100, 0);
  if (attendant) {
    if (study) {
      draw(ctx, 'attendantNeck', -100, -3);
      draw(ctx, 'attendantBody', -130, 143);
    }
    draw(ctx, name, -100, -3);
    draw(ctx, 'attendantEyes', -40, 101);
    if (!study) draw(ctx, 'attendantBody', -130, 142);
  } else {
    if (study) {
      draw(ctx, 'harrowNeck', -100, -12);
      draw(ctx, 'harrowBody', -120, 122);
    }
    draw(ctx, name, -100, -12);
    draw(ctx, 'harrowEyes', -40, 90);
    if (!study) draw(ctx, 'harrowBody', -120, 130);
  }
}

function initialize() {
  document.querySelectorAll('[data-portrait]').forEach(portrait);
  document.querySelectorAll('[data-staff]').forEach(staffPortrait);
  const stages = Array.from(document.querySelectorAll('canvas[data-facing]'), canvas => ({
    canvas, spec: gait[canvas.closest('[data-gait]').dataset.gait], facing: Number(canvas.dataset.facing),
  }));
  const play = document.querySelector('#play');
  const knees = document.querySelector('#knees');
  const joints = document.querySelector('#joints');
  const slider = document.querySelector('#phase');
  const phaseLabel = document.querySelector('#phase-label');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduceMotion.matches;
  let elapsed = 0;
  let sharedPhase = 0;
  let lastTime;
  let frameID;

  function render() {
    const scale = 0.36;
    const floor = 326;
    for (const { canvas, spec, facing } of stages) {
      const ctx = canvasContext(canvas);
      const phase = cycle(sharedPhase + elapsed / spec.duration);
      const ground = 203 + spec.rise * Math.cos(phase * Math.PI * 4);
      ctx.strokeStyle = '#e8bc7680';
      ctx.beginPath();
      ctx.moveTo(16, floor + 0.5);
      ctx.lineTo(264, floor + 0.5);
      ctx.stroke();
      ctx.fillStyle = '#090e17a0';
      ctx.beginPath();
      ctx.ellipse(142, floor + 1, 57, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(140, floor - ground * scale);
      ctx.scale(scale * facing, scale);
      figure(ctx, { facing, spec, phase, hinged: knees.value === 'hinged', ground, joints: joints.checked });
    }
  }

  function tick(now) {
    if (lastTime !== undefined) elapsed += Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    render();
    const percent = Math.floor(100 * cycle(sharedPhase + elapsed / gait.purposeful.duration));
    if (Number(slider.value) !== percent) {
      slider.value = percent;
      phaseLabel.textContent = `${percent}%`;
    }
    frameID = requestAnimationFrame(tick);
  }

  function setPlaying(state) {
    playing = state;
    cancelAnimationFrame(frameID);
    lastTime = undefined;
    play.textContent = playing ? 'Pause' : 'Play';
    if (playing) frameID = requestAnimationFrame(tick);
  }

  play.addEventListener('click', () => setPlaying(!playing));
  slider.addEventListener('input', () => {
    setPlaying(false);
    elapsed = 0;
    sharedPhase = Number(slider.value) / 100;
    phaseLabel.textContent = `${slider.value}%`;
    render();
  });
  for (const control of [knees, joints]) control.addEventListener('change', render);
  reduceMotion.addEventListener('change', event => { if (event.matches) setPlaying(false); });

  render();
  setPlaying(playing);
}

atlas.addEventListener('load', initialize, { once: true });
atlas.addEventListener('error', () => { document.querySelector('#load-error').hidden = false; }, { once: true });
atlas.src = 'character-studies.png?v=2';
