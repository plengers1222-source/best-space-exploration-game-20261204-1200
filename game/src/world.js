import { FIELD, SHIP, FUEL, SCAN, PLANETS, STATION, ORE, ASTEROIDS, ASTEROID_FIELDS, SCORE } from './config.js';
import { pick } from './random.js';

export const EVENT_ORE = 1;
export const EVENT_SCAN = 2;
export const EVENT_HIT = 4;
export const EVENT_DOCK = 8;
export const EVENT_OVER = 16;

export function createWorld(rng) {
  const ship = {
    x: STATION.x + STATION.radius + 35,
    y: STATION.y,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    radius: SHIP.radius,
    hull: SHIP.hull,
    fuel: FUEL.max,
    docked: true
  };

  // Planets
  const planets = PLANETS.map(p => ({
    ...p,
    scanned: false,
    scanProgress: 0
  }));

  // Ore crystals
  const ores = [];
  while (ores.length < ORE.count) {
    const x = 200 + rng() * (FIELD.width - 400);
    const y = 200 + rng() * (FIELD.height - 400);
    let valid = true;
    // Check distance from station
    const dxs = x - STATION.x;
    const dys = y - STATION.y;
    if (Math.sqrt(dxs * dxs + dys * dys) < STATION.radius + 80) valid = false;
    // Check distance from planets
    for (const p of planets) {
      const dx = x - p.x;
      const dy = y - p.y;
      if (Math.sqrt(dx * dx + dy * dy) < p.radius + ORE.minDistFromPlanets) {
        valid = false;
        break;
      }
    }
    // Check distance from other ores
    for (const o of ores) {
      const dx = x - o.x;
      const dy = y - o.y;
      if (Math.sqrt(dx * dx + dy * dy) < 40) {
        valid = false;
        break;
      }
    }
    if (valid) {
      ores.push({
        id: ores.length,
        x,
        y,
        radius: ORE.radius,
        collected: false,
        value: ORE.value
      });
    }
  }

  // Asteroids
  const asteroids = [];
  for (let i = 0; i < ASTEROIDS.count; i++) {
    const field = pick(rng, ASTEROID_FIELDS);
    const angle = rng() * Math.PI * 2;
    const dist = rng() * field.radius;
    const x = field.x + Math.cos(angle) * dist;
    const y = field.y + Math.sin(angle) * dist;
    const radius = ASTEROIDS.minRadius + rng() * (ASTEROIDS.maxRadius - ASTEROIDS.minRadius);
    const speed = (15 + rng() * ASTEROIDS.speed);
    const moveAngle = rng() * Math.PI * 2;
    asteroids.push({
      x,
      y,
      vx: Math.cos(moveAngle) * speed,
      vy: Math.sin(moveAngle) * speed,
      radius,
      rotation: rng() * Math.PI * 2,
      rotSpeed: (-1 + rng() * 2) * 1.5
    });
  }

  const state = {
    ship,
    planets,
    ores,
    asteroids,
    score: 0,
    oreCount: 0,
    planetsScanned: 0,
    elapsed: 0,
    surveyComplete: false,
    log: [{ time: 0, text: 'Kestrel docked at Harbor Station. Ready for Veyl Reach survey.' }]
  };

  function reset() {
    ship.x = STATION.x + STATION.radius + 35;
    ship.y = STATION.y;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = -Math.PI / 2;
    ship.hull = SHIP.hull;
    ship.fuel = FUEL.max;
    ship.docked = true;

    for (const p of planets) {
      p.scanned = false;
      p.scanProgress = 0;
    }
    for (const o of ores) {
      o.collected = false;
    }
    state.score = 0;
    state.oreCount = 0;
    state.planetsScanned = 0;
    state.elapsed = 0;
    state.surveyComplete = false;
    state.log = [{ time: 0, text: 'Kestrel docked at Harbor Station. Ready for Veyl Reach survey.' }];
  }

  function addLog(text) {
    const minutes = Math.floor(state.elapsed / 60);
    const seconds = Math.floor(state.elapsed % 60);
    const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    state.log.unshift({ time: timeStr, text });
    if (state.log.length > 15) state.log.pop();
  }

  function step(dt, input, soundBank) {
    if (ship.hull <= 0) return EVENT_OVER;

    state.elapsed += dt;
    let events = 0;

    // Input steering
    const turn = input.axisX();
    if (turn !== 0) {
      ship.angle += turn * SHIP.turnRate * dt;
    }

    const thrusting = (input.axisY() < 0 || input.isDown('ArrowUp') || input.isDown('KeyW')) && ship.fuel > 0;
    if (thrusting) {
      ship.docked = false;
      ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
      ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
      ship.fuel = Math.max(0, ship.fuel - FUEL.thrustDrain * dt);
    }

    // Drag & speed clamp
    ship.vx *= Math.pow(SHIP.drag, dt);
    ship.vy *= Math.pow(SHIP.drag, dt);
    const speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
    if (speed > SHIP.maxSpeed) {
      ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
      ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
    }

    // Move ship
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;

    // World bounds clamp
    ship.x = Math.max(ship.radius, Math.min(FIELD.width - ship.radius, ship.x));
    ship.y = Math.max(ship.radius, Math.min(FIELD.height - ship.radius, ship.y));

    // Station docking check
    const dxSt = ship.x - STATION.x;
    const dySt = ship.y - STATION.y;
    const distSt = Math.sqrt(dxSt * dxSt + dySt * dySt);
    if (distSt < STATION.radius + ship.radius) {
      if (!ship.docked) {
        ship.docked = true;
        events |= EVENT_DOCK;
        addLog('Docked at Harbor Station. Refueling and hull repair complete.');
      }
      ship.fuel = Math.min(FUEL.max, ship.fuel + FUEL.refillRate * dt);
      ship.hull = Math.min(SHIP.hull, ship.hull + FUEL.refillRate * dt);
      ship.vx = 0;
      ship.vy = 0;
    }

    // Ore collection check
    for (const o of ores) {
      if (o.collected) continue;
      const dx = ship.x - o.x;
      const dy = ship.y - o.y;
      if (Math.sqrt(dx * dx + dy * dy) < ship.radius + o.radius) {
        o.collected = true;
        state.oreCount += 1;
        state.score += ORE.value;
        events |= EVENT_ORE;
        if (soundBank) soundBank.blip();
        addLog(`Collected ore crystal (+${ORE.value} pts). Total ore: ${state.oreCount}`);
      }
    }

    // Planet scanning check
    let nearPlanet = null;
    for (const p of planets) {
      const dx = ship.x - p.x;
      const dy = ship.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < p.radius + SCAN.radius) {
        nearPlanet = p;
        break;
      }
    }

    const scanningInput = input.isDown('KeyE') || input.pointer.down;
    if (nearPlanet && !nearPlanet.scanned && scanningInput && ship.fuel >= FUEL.scanDrain * dt) {
      ship.fuel = Math.max(0, ship.fuel - FUEL.scanDrain * dt);
      nearPlanet.scanProgress += dt;
      if (Math.random() < 0.2 && soundBank) soundBank.ping();
      if (nearPlanet.scanProgress >= SCAN.seconds) {
        nearPlanet.scanned = true;
        state.planetsScanned += 1;
        state.score += SCORE.scanBonus;
        events |= EVENT_SCAN;
        if (soundBank) soundBank.ping();
        addLog(`Surveyed ${nearPlanet.name}: ${nearPlanet.blurb} (+${SCORE.scanBonus} pts)`);

        if (state.planetsScanned === planets.length && !state.surveyComplete) {
          state.surveyComplete = true;
          state.score += SCORE.surveyAllBonus;
          if (soundBank) soundBank.fanfare();
          addLog(`All 5 planets surveyed! Survey Complete bonus +${SCORE.surveyAllBonus} pts!`);
        }
      }
    }

    // Asteroids movement & collision
    for (const ast of asteroids) {
      ast.x += ast.vx * dt;
      ast.y += ast.vy * dt;
      ast.rotation += ast.rotSpeed * dt;

      // Wrap asteroids around field
      if (ast.x < -100) ast.x = FIELD.width + 100;
      if (ast.x > FIELD.width + 100) ast.x = -100;
      if (ast.y < -100) ast.y = FIELD.height + 100;
      if (ast.y > FIELD.height + 100) ast.y = -100;

      // Collision with ship
      const dx = ship.x - ast.x;
      const dy = ship.y - ast.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < ship.radius + ast.radius) {
        ship.hull -= 18 * dt;
        events |= EVENT_HIT;
        if (soundBank && Math.random() < 0.05) soundBank.thud();
        if (ship.hull <= 0) {
          ship.hull = 0;
          events |= EVENT_OVER;
          if (soundBank) soundBank.gameOver();
          addLog('Critical hull failure! Kestrel destroyed.');
        }
      }
    }

    if (ship.fuel <= 5 && Math.random() < 0.01 && soundBank) {
      soundBank.alarm();
    }

    return events;
  }

  return { state, reset, step };
}
