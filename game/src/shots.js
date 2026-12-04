import { STEP, SCAN, STATION } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    const ship = world.state.ship;
    let returningToStation = false;

    let fakeInputState = {
      turnVal: 0,
      thrusting: false,
      scanning: false
    };

    const fakeInput = {
      axisX: () => fakeInputState.turnVal,
      axisY: () => (fakeInputState.thrusting ? -1 : 0),
      isDown: (code) => {
        if (code === 'ArrowUp' || code === 'KeyW') return fakeInputState.thrusting;
        if (code === 'KeyE') return fakeInputState.scanning;
        return false;
      },
      pointer: { down: false }
    };

    for (let i = 0; i < 4500; i++) {
      if (ship.fuel < 25 && !returningToStation && world.state.planets.some(p => !p.scanned)) {
        returningToStation = true;
      }

      let currentTarget;
      if (returningToStation) {
        currentTarget = { x: STATION.x, y: STATION.y, radius: STATION.radius, isStation: true };
        if (ship.docked && ship.fuel > 95) {
          returningToStation = false;
        }
      } else {
        const unscanned = world.state.planets.filter(p => !p.scanned);
        if (unscanned.length === 0) {
          break;
        }
        let nearest = unscanned[0];
        let minDist = Infinity;
        for (const p of unscanned) {
          const dx = p.x - ship.x;
          const dy = p.y - ship.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < minDist) {
            minDist = dist;
            nearest = p;
          }
        }
        currentTarget = nearest;
      }

      const dx = currentTarget.x - ship.x;
      const dy = currentTarget.y - ship.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const targetAngle = Math.atan2(dy, dx);

      let diff = targetAngle - ship.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      if (diff > 0.08) {
        fakeInputState.turnVal = 1;
      } else if (diff < -0.08) {
        fakeInputState.turnVal = -1;
      } else {
        fakeInputState.turnVal = 0;
      }

      const isPlanet = !currentTarget.isStation;
      const stopDist = isPlanet ? currentTarget.radius + SCAN.radius - 20 : currentTarget.radius + 10;

      if (dist > stopDist) {
        fakeInputState.thrusting = Math.abs(diff) < 0.9 && ship.fuel > 3;
      } else {
        fakeInputState.thrusting = false;
      }

      if (isPlanet && dist <= currentTarget.radius + SCAN.radius) {
        fakeInputState.scanning = true;
      } else {
        fakeInputState.scanning = false;
      }

      world.step(STEP, fakeInput, null);

      if (world.state.score > 0 && world.state.planetsScanned >= 1 && currentTarget.scanned) {
        for (let j = 0; j < 40; j++) {
          fakeInputState.thrusting = false;
          fakeInputState.scanning = true;
          world.step(STEP, fakeInput, null);
        }
        break;
      }
    }

    return { screen: SCREEN_PLAY, best: 250 };
  } else if (name === 'survey') {
    const ship = world.state.ship;
    let target = world.state.planets[0];
    let minDist = Infinity;
    for (const p of world.state.planets) {
      const dx = p.x - ship.x;
      const dy = p.y - ship.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDist) {
        minDist = dist;
        target = p;
      }
    }

    const fakeInput = {
      axisX: () => {
        const dx = target.x - ship.x;
        const dy = target.y - ship.y;
        const targetAngle = Math.atan2(dy, dx);
        let diff = targetAngle - ship.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (diff > 0.1) return 1;
        if (diff < -0.1) return -1;
        return 0;
      },
      axisY: () => {
        const dx = target.x - ship.x;
        const dy = target.y - ship.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > target.radius + SCAN.radius - 20) {
          return -1;
        }
        return 0;
      },
      isDown: (code) => {
        const dx = target.x - ship.x;
        const dy = target.y - ship.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= target.radius + SCAN.radius - 5) {
          if (code === 'KeyE' || code === 'ArrowUp' || code === 'KeyW') return true;
        }
        if (code === 'ArrowUp' || code === 'KeyW') {
          return dist > target.radius + SCAN.radius - 20;
        }
        return false;
      },
      pointer: { down: false }
    };

    for (let i = 0; i < 1500; i++) {
      const dx = target.x - ship.x;
      const dy = target.y - ship.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= target.radius + SCAN.radius - 5 && target.scanProgress >= SCAN.seconds * 0.7) {
        break;
      }
      world.step(STEP, fakeInput, null);
    }
    return { screen: SCREEN_PLAY, best: 250 };
  } else if (name === 'end') {
    // Simulate game over or survey complete state
    world.state.score = 750;
    world.state.planetsScanned = 5;
    world.state.surveyComplete = true;
    world.state.ship.hull = 0;
    return { screen: SCREEN_OVER, best: 750 };
  } else {
    // start screen
    return { screen: SCREEN_TITLE, best: 250 };
  }
}
