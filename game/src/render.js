import { FIELD, VIEW, FONT, PALETTE, STATION, SCAN } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const scaleX = width / VIEW.width;
    const scaleY = height / VIEW.height;
    scale = Math.min(scaleX, scaleY);
    offsetX = (width - VIEW.width * scale) / 2;
    offsetY = (height - VIEW.height * scale) / 2;
  }

  window.addEventListener('resize', resize);
  resize();

  function drawText(text, x, y, size, color, align = 'left', baseline = 'top') {
    context.font = `${size}px ${FONT}`;
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = baseline;
    context.fillText(text, x, y);
  }

  function draw(state, screen, bestScore, muted = false) {
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.save();
    context.translate(offsetX, offsetY);
    context.scale(scale, scale);

    // Camera follow ship
    const ship = state.ship;
    let camX = ship.x - VIEW.width / 2;
    let camY = ship.y - VIEW.height / 2;
    camX = Math.max(0, Math.min(FIELD.width - VIEW.width, camX));
    camY = Math.max(0, Math.min(FIELD.height - VIEW.height, camY));

    context.save();
    context.translate(-camX, -camY);

    // 1. Background stars (pseudo-random grid based on coords)
    context.fillStyle = PALETTE.star;
    for (let x = 200; x < FIELD.width; x += 400) {
      for (let y = 200; y < FIELD.height; y += 400) {
        const sx = (x * 9301 + 49297) % FIELD.width;
        const sy = (y * 49297 + 9301) % FIELD.height;
        context.fillRect(sx, sy, 2, 2);
        context.fillStyle = '#334155';
        context.fillRect(sx + 120, sy - 80, 1.5, 1.5);
        context.fillStyle = PALETTE.star;
      }
    }

    // 2. Asteroid fields & Asteroids
    for (const ast of state.asteroids) {
      context.save();
      context.translate(ast.x, ast.y);
      context.rotate(ast.rotation);
      context.strokeStyle = '#475569';
      context.fillStyle = '#1e293b';
      context.lineWidth = 2;
      context.beginPath();
      const pts = 7;
      for (let i = 0; i < pts; i++) {
        const angle = (i / pts) * Math.PI * 2;
        const r = ast.radius * (0.8 + 0.3 * Math.sin(i * 3));
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.closePath();
      context.fill();
      context.stroke();
      context.restore();
    }

    // 3. Harbor Station
    context.save();
    context.translate(STATION.x, STATION.y);
    context.strokeStyle = '#38bdf8';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(0, 0, STATION.radius, 0, Math.PI * 2);
    context.fillStyle = '#0f172a';
    context.fill();
    context.stroke();

    // Rotating docking ring / beacon
    const beaconAngle = state.elapsed * 1.5;
    context.strokeStyle = '#22c55e';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 0, STATION.radius - 8, beaconAngle, beaconAngle + Math.PI / 2);
    context.stroke();

    drawText(STATION.name, 0, -STATION.radius - 22, 14, PALETTE.text, 'center');
    context.restore();

    // 4. Planets
    for (const p of state.planets) {
      context.save();
      context.translate(p.x, p.y);

      // Planet body gradient
      const grad = context.createRadialGradient(-p.radius * 0.3, -p.radius * 0.3, p.radius * 0.1, 0, 0, p.radius);
      grad.addColorStop(0, p.color2);
      grad.addColorStop(1, p.color);
      context.fillStyle = grad;
      context.beginPath();
      context.arc(0, 0, p.radius, 0, Math.PI * 2);
      context.fill();

      // Ring if present
      if (p.ring) {
        context.strokeStyle = 'rgba(200, 220, 255, 0.4)';
        context.lineWidth = 6;
        context.beginPath();
        context.ellipse(0, 0, p.radius * 1.6, p.radius * 0.6, Math.PI / 6, 0, Math.PI * 2);
        context.stroke();
      }

      // Scan radius indicator when nearby or scanning
      if (!p.scanned) {
        context.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        context.lineWidth = 1.5;
        context.setLineDash([4, 4]);
        context.beginPath();
        context.arc(0, 0, p.radius + SCAN.radius, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);

        if (p.scanProgress > 0) {
          context.strokeStyle = '#38bdf8';
          context.lineWidth = 4;
          context.beginPath();
          context.arc(0, 0, p.radius + 8, -Math.PI / 2, -Math.PI / 2 + (p.scanProgress / SCAN.seconds) * Math.PI * 2);
          context.stroke();
        }
      } else {
        context.strokeStyle = '#22c55e';
        context.lineWidth = 2;
        context.beginPath();
        context.arc(0, 0, p.radius + 6, 0, Math.PI * 2);
        context.stroke();
      }

      drawText(p.name, 0, p.radius + 10, 16, PALETTE.planetLabel, 'center');
      if (p.scanned) {
        drawText('✓ SURVEYED', 0, p.radius + 28, 11, '#22c55e', 'center');
      }

      context.restore();
    }

    // 5. Ore Crystals
    for (const o of state.ores) {
      if (o.collected) continue;
      context.save();
      context.translate(o.x, o.y);
      context.fillStyle = PALETTE.ore;
      context.strokeStyle = '#fef08a';
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(0, -o.radius);
      context.lineTo(o.radius * 0.7, 0);
      context.lineTo(0, o.radius);
      context.lineTo(-o.radius * 0.7, 0);
      context.closePath();
      context.fill();
      context.stroke();
      context.restore();
    }

    // 6. Kestrel Ship
    context.save();
    context.translate(ship.x, ship.y);
    context.rotate(ship.angle);

    // Thruster flame
    if (Math.random() < 0.7 && (state.elapsed * 60 | 0) % 2 === 0) {
      context.fillStyle = PALETTE.thrust;
      context.beginPath();
      context.moveTo(-ship.radius - 12, 0);
      context.lineTo(-ship.radius, -6);
      context.lineTo(-ship.radius, 6);
      context.closePath();
      context.fill();
    }

    // Ship hull polygon
    context.fillStyle = PALETTE.ship;
    context.strokeStyle = PALETTE.shipGlow;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(ship.radius + 4, 0);
    context.lineTo(-ship.radius, -ship.radius * 0.75);
    context.lineTo(-ship.radius * 0.5, 0);
    context.lineTo(-ship.radius, ship.radius * 0.75);
    context.closePath();
    context.fill();
    context.stroke();

    context.restore();

    context.restore(); // restore camera transform

    // 7. HUD (Fixed to VIEW screen)
    // Top HUD bar background
    context.fillStyle = 'rgba(15, 23, 42, 0.85)';
    context.fillRect(0, 0, VIEW.width, 70);
    context.strokeStyle = PALETTE.panelBorder;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, 70);
    context.lineTo(VIEW.width, 70);
    context.stroke();

    // Score & Ore
    drawText(`SCORE: ${state.score}`, 30, 18, 20, PALETTE.text);
    drawText(`ORE: ${state.oreCount}/${state.ores.length}`, 30, 42, 14, PALETTE.ore);

    // Planets Scanned
    drawText(`SURVEY: ${state.planetsScanned}/5 PLANETS`, 280, 18, 18, PALETTE.text);
    const scannedNames = state.planets.map(p => `${p.name[0]}${p.scanned ? '✓' : '·'}`).join(' ');
    drawText(scannedNames, 280, 42, 14, PALETTE.muted);

    // Fuel Gauge
    drawText('FUEL', 600, 18, 14, PALETTE.muted);
    context.fillStyle = '#1e293b';
    context.fillRect(600, 38, 160, 12);
    context.fillStyle = ship.fuel < 25 ? PALETTE.fuelLow : PALETTE.fuel;
    context.fillRect(600, 38, 160 * (ship.fuel / 100), 12);
    context.strokeStyle = PALETTE.panelBorder;
    context.strokeRect(600, 38, 160, 12);

    // Hull Gauge
    drawText('HULL', 800, 18, 14, PALETTE.muted);
    context.fillStyle = '#1e293b';
    context.fillRect(800, 38, 160, 12);
    context.fillStyle = PALETTE.hull;
    context.fillRect(800, 38, 160 * (ship.hull / 100), 12);
    context.strokeStyle = PALETTE.panelBorder;
    context.strokeRect(800, 38, 160, 12);

    // Controls hint / Mute status
    drawText(`[M] Mute: ${muted ? 'ON' : 'OFF'}  [P] Pause  [E] Scan Planet`, VIEW.width - 30, 24, 13, PALETTE.muted, 'right');

    // 8. Discovery Log Panel (bottom left)
    context.fillStyle = 'rgba(15, 23, 42, 0.9)';
    context.strokeStyle = PALETTE.panelBorder;
    context.fillRect(20, VIEW.height - 210, 400, 190);
    context.strokeRect(20, VIEW.height - 210, 400, 190);
    drawText('DISCOVERY LOG', 35, VIEW.height - 200, 14, PALETTE.logText);

    let logY = VIEW.height - 176;
    for (let i = 0; i < Math.min(6, state.log.length); i++) {
      const entry = state.log[i];
      drawText(`[${entry.time}] ${entry.text}`, 35, logY, 11, PALETTE.text);
      logY += 22;
    }

    // 9. Screens Overlay (Title, Paused, Over)
    if (screen === SCREEN_TITLE) {
      drawOverlayPanel(
        'VEYL DRIFT',
        [
          'Pilot the survey skiff Kestrel across the Veyl Reach star map.',
          'Scan all 5 planetary worlds, collect heavy mineral ore crystals,',
          'manage fuel, and return to Harbor Station to refuel & repair.',
          '',
          'Controls: WASD / Arrows to Thrust & Turn',
          'Hold E (or click) near planets to Scan',
          'Press ENTER to Begin Survey'
        ],
        `Best Score: ${bestScore}`
      );
    } else if (screen === SCREEN_PAUSED) {
      drawOverlayPanel(
        'MISSION PAUSED',
        ['System standing by.', 'Press P or ENTER to resume survey.'],
        `Current Score: ${state.score}`
      );
    } else if (screen === SCREEN_OVER) {
      const title = state.surveyComplete ? 'SURVEY COMPLETE!' : 'MISSION END';
      const summary = state.surveyComplete
        ? `Magnificent success! All worlds charted. Final Score: ${state.score}`
        : `Vessel lost in the Veyl Reach. Final Score: ${state.score}`;
      drawOverlayPanel(
        title,
        [summary, `Planets Surveyed: ${state.planetsScanned}/5  |  Ore Collected: ${state.oreCount}`, '', 'Press ENTER to Launch New Survey'],
        `Best Score: ${bestScore}`
      );
    }

    context.restore();
  }

  function drawOverlayPanel(title, lines, footer) {
    const pw = 680;
    const ph = 380;
    const px = (VIEW.width - pw) / 2;
    const py = (VIEW.height - ph) / 2;

    context.fillStyle = 'rgba(5, 7, 15, 0.92)';
    context.fillRect(px, py, pw, ph);
    context.strokeStyle = PALETTE.panelBorder;
    context.lineWidth = 3;
    context.strokeRect(px, py, pw, ph);

    drawText(title, VIEW.width / 2, py + 36, 32, PALETTE.text, 'center');

    let ly = py + 100;
    for (const line of lines) {
      drawText(line, VIEW.width / 2, ly, 16, line.includes('Controls') || line.includes('Press') ? PALETTE.logText : PALETTE.muted, 'center');
      ly += 26;
    }

    drawText(footer, VIEW.width / 2, py + ph - 45, 18, PALETTE.ore, 'center');
  }

  return { draw };
}
