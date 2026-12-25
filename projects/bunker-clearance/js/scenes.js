(function (root) {
  'use strict';

  // =========================================================================
  // CUSTOM SVG VIEWPORT ARTWORK & SMOOTH IN-PLACE SCENE UPDATES
  // =========================================================================

  function renderHotspot(x, y, clueId, label, clues) {
    const found = clues.includes(clueId);
    const ringCol = found ? '#34d399' : '#f59e0b';
    const safeLabel = label.replace(/"/g, '&quot;');
    return `
      <g data-hotspot="${clueId}"
         onclick="BunkerGame.inspectClue('${clueId}')"
         onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();BunkerGame.inspectClue('${clueId}');}"
         class="svg-hotspot"
         tabindex="0"
         role="button"
         aria-label="Inspect ${safeLabel}${found ? ' (Logged)' : ''}">
        <circle cx="${x}" cy="${y}" r="20" fill="transparent"/>
        <circle class="hotspot-outer ${found ? '' : 'hotspot-ring'}" cx="${x}" cy="${y}" r="13" fill="${ringCol}" fill-opacity="0.18" stroke="${ringCol}" stroke-width="1.5"/>
        <circle class="hotspot-dot" cx="${x}" cy="${y}" r="4.5" fill="${ringCol}" stroke="#0f172a" stroke-width="1.5"/>
        <title>Inspect: ${safeLabel}</title>
      </g>
    `;
  }

  function updateHotspotVisual(clueId) {
    const g = document.querySelector(`[data-hotspot="${clueId}"]`);
    if (!g) return;
    const outer = g.querySelector('.hotspot-outer');
    const dot = g.querySelector('.hotspot-dot');
    if (outer) {
      outer.setAttribute('fill', '#34d399');
      outer.setAttribute('stroke', '#34d399');
      outer.classList.remove('hotspot-ring');
    }
    if (dot) {
      dot.setAttribute('fill', '#34d399');
    }
  }

  const R1_PLAYER_POSITIONS = [
    { x: 115, y: 392 },
    { x: 280, y: 355 },
    { x: 430, y: 312 },
    { x: 400, y: 248 }
  ];

  function updateRung1SceneInPlace(state) {
    const player = document.getElementById('r1-player-marker');
    const pPos = R1_PLAYER_POSITIONS[Math.min(state.r1Sector, 3)];
    if (player) {
      player.setAttribute('transform', `translate(${pPos.x}, ${pPos.y})`);
    }
    const door = document.getElementById('r1-airlock-door');
    const lamp = document.getElementById('r1-airlock-lamp');
    if (door) door.setAttribute('stroke', state.r1Sector >= 3 ? '#34d399' : '#d97706');
    if (lamp) lamp.setAttribute('fill', state.r1Sector >= 3 ? '#34d399' : '#f59e0b');
  }

  function updateRung1Sweep(sweepPos) {
    const cone1 = document.getElementById('svg-turret-cone');
    const cone2 = document.getElementById('svg-turret-cone-2');
    if (cone1 && cone2) {
      const xOffset = (sweepPos - 50) * 3.4;
      cone1.setAttribute('points', `288,148 ${160 + xOffset},440 ${290 + xOffset},440`);
      cone2.setAttribute('points', `518,148 ${470 - xOffset},440 ${600 - xOffset},440`);
    }
  }

  function updateRung2Needles(psi) {
    const d1 = document.getElementById('svg-dial-1');
    const d2 = document.getElementById('svg-dial-2');
    if (!d1 || !d2) return;
    // Map simulated PSI (105..260) to dial angle & slight steam vibration
    const severity = Math.max(0, Math.min(1, (psi - 105) / 150));
    const jitter = (Math.random() - 0.5) * (1.5 + severity * 7);
    const x1 = 125 + severity * 14 + jitter;
    const x2 = 185 + severity * 13 - jitter;
    d1.setAttribute('x2', x1.toFixed(1));
    d2.setAttribute('x2', x2.toFixed(1));
  }

  function updateRung3ConduitInPlace(state) {
    const totalAmps = state.r3Chiller + state.r3Scrubber + state.r3MagRail + state.r3Heater;
    const busColor = state.r3Solved ? '#34d399' : (totalAmps > 100 ? '#ef4444' : '#38bdf8');
    const gate = document.getElementById('r3-bulkhead-gate');
    const ring = document.getElementById('r3-bulkhead-ring');
    const heaterLine = document.getElementById('r3-heater-conduit');
    if (gate) gate.setAttribute('stroke', busColor);
    if (ring) ring.setAttribute('stroke', busColor);
    if (heaterLine) heaterLine.setAttribute('stroke', state.r3Heater === 0 ? '#334155' : '#fb7185');
  }

  function updateRung4WheelInPlace(state) {
    const wheel = document.getElementById('dogging-wheel-group');
    if (wheel) {
      wheel.style.transform = `rotate(${state.r4WheelTurns * 60}deg)`;
    }
  }

  function renderViewportSVG(stage, state) {
    if (!stage) return;

    if (state.rung === 1) {
      const xOffset = (state.r1SweepPos - 50) * 3.4;
      const pPos = R1_PLAYER_POSITIONS[Math.min(state.r1Sector, 3)];

      stage.innerHTML = `
        <svg viewBox="0 0 800 450" class="scene-svg" role="img" aria-label="Surface approach: Fort Douaumont carapace and snow-swept blast trench">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0b1016"/>
              <stop offset="55%" stop-color="#1c2632"/>
              <stop offset="100%" stop-color="#2c3744"/>
            </linearGradient>
            <linearGradient id="radarCone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ef4444" stop-opacity="0.48"/>
              <stop offset="100%" stop-color="#ef4444" stop-opacity="0.03"/>
            </linearGradient>
          </defs>

          <!-- Stormy Winter Sky -->
          <rect width="800" height="450" fill="url(#skyGrad)"/>

          <!-- Distant Snow Ridges -->
          <path d="M0 190 Q120 155 240 178 T520 168 T800 185 L800 260 L0 260 Z" fill="#182029"/>

          <!-- Fort Douaumont Buried Ferro-Concrete Carapace -->
          <path d="M90 250 Q190 148 310 145 L510 145 Q635 150 725 250 Z" fill="#394149" stroke="#22282e" stroke-width="3"/>
          <!-- Snow Cap on Carapace -->
          <path d="M125 220 Q215 148 310 145 L510 145 Q605 150 685 215 Q610 202 530 212 Q410 195 290 210 Q195 205 125 220 Z" fill="#cdd7e0" opacity="0.82"/>

          <!-- Retractable 155mm Steel Cupolas -->
          <g>
            <path d="M255 152 A34 18 0 0 1 323 152 Z" fill="#161a1f" stroke="#556270" stroke-width="2"/>
            <line x1="295" y1="143" x2="332" y2="136" stroke="#1e242b" stroke-width="5" stroke-linecap="round"/>
            <circle cx="288" cy="148" r="3.5" fill="#ef4444"/>

            <path d="M485 152 A34 18 0 0 1 553 152 Z" fill="#161a1f" stroke="#556270" stroke-width="2"/>
            <line x1="522" y1="143" x2="558" y2="136" stroke="#1e242b" stroke-width="5" stroke-linecap="round"/>
            <circle cx="518" cy="148" r="3.5" fill="#ef4444"/>
          </g>

          <!-- Concrete Buttresses & Sunken Casemate Airlock Portal -->
          <polygon points="325,175 352,175 340,262 308,262" fill="#2b3138"/>
          <polygon points="448,175 475,175 492,262 460,262" fill="#2b3138"/>
          <rect x="352" y="186" width="96" height="76" rx="4" fill="#191d22" stroke="#4d5763" stroke-width="2"/>
          <rect id="r1-airlock-door" x="374" y="204" width="52" height="56" rx="3" fill="#252c34" stroke="${state.r1Sector >= 3 ? '#34d399' : '#d97706'}" stroke-width="2"/>
          <circle id="r1-airlock-lamp" cx="400" cy="195" r="4" fill="${state.r1Sector >= 3 ? '#34d399' : '#f59e0b'}" class="flicker-lamp"/>

          <!-- Sunken Blast Trench & Duckboard Bridge -->
          <polygon points="0,255 800,255 800,450 0,450" fill="#222930"/>
          <polygon points="45,450 245,275 565,275 745,450" fill="#14181d" stroke="#39424c" stroke-width="2"/>
          <!-- Trench Duckboards & Bridge -->
          <polygon points="260,340 535,340 555,365 245,365" fill="#3a2e25" stroke="#574639" stroke-width="2"/>
          <!-- Rusted Czech Hedgehog & Kinetic Barriers -->
          <g stroke="#5c4033" stroke-width="3.5" stroke-linecap="round">
            <line x1="95" y1="365" x2="130" y2="405"/><line x1="130" y1="365" x2="95" y2="405"/><line x1="112" y1="358" x2="112" y2="410"/>
            <line x1="635" y1="355" x2="670" y2="395"/><line x1="670" y1="355" x2="635" y2="395"/><line x1="652" y1="348" x2="652" y2="400"/>
          </g>

          <!-- Dying Amber Perimeter Strobe Post -->
          <line x1="610" y1="255" x2="610" y2="310" stroke="#475569" stroke-width="3"/>
          <circle cx="610" cy="252" r="6" fill="#f59e0b" class="flicker-lamp"/>

          <!-- Sweeping Turret Millimeter-Wave Cones -->
          <polygon id="svg-turret-cone" points="288,148 ${160 + xOffset},440 ${290 + xOffset},440" fill="url(#radarCone)"/>
          <polygon id="svg-turret-cone-2" points="518,148 ${470 - xOffset},440 ${600 - xOffset},440" fill="url(#radarCone)"/>

          <!-- Player Silhouette Advancing Across Sectors -->
          <g id="r1-player-marker" transform="translate(${pPos.x}, ${pPos.y})" class="player-glide">
            <circle cx="0" cy="-16" r="6" fill="#38bdf8"/>
            <path d="M-9,4 L-6,-9 L6,-9 L9,4 Z" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/>
            <circle cx="0" cy="-5" r="16" fill="none" stroke="#38bdf8" stroke-width="1" stroke-dasharray="3,3"/>
          </g>

          <!-- Drifting Snowflakes -->
          <g fill="#e2e8f0" opacity="0.65">
            <circle cx="130" cy="40" r="2" class="snow-dot"/>
            <circle cx="290" cy="15" r="1.8" class="snow-dot" style="animation-delay:0.7s"/>
            <circle cx="460" cy="30" r="2.2" class="snow-dot" style="animation-delay:1.4s"/>
            <circle cx="640" cy="20" r="1.6" class="snow-dot" style="animation-delay:2.1s"/>
            <circle cx="740" cy="55" r="2" class="snow-dot" style="animation-delay:1.1s"/>
          </g>

          <!-- Interactive Clue Hotspots -->
          ${renderHotspot(288, 142, 'cupola', 'Retractable 155mm Sensor Cupola', state.clues)}
          ${renderHotspot(195, 222, 'barrier', 'Cratered Ferro-Concrete Carapace', state.clues)}
          ${renderHotspot(610, 252, 'strobe', 'Dying Amber Perimeter Strobe', state.clues)}
        </svg>
      `;

    } else if (state.rung === 2) {
      const dialCol = state.r2ValveSolved ? '#34d399' : '#ef4444';
      stage.innerHTML = `
        <svg viewBox="0 0 800 450" class="scene-svg" role="img" aria-label="Decontamination throat with steam manifold and gatekeeper Cletus">
          <rect width="800" height="450" fill="#121518"/>
          <path d="M40 450 L40 160 A360 150 0 0 1 760 160 L760 450 Z" fill="#1d2227" stroke="#333b42" stroke-width="6"/>
          <path d="M165 450 L165 185 A235 110 0 0 1 635 185 L635 450 Z" fill="#15191d" stroke="#2c333a" stroke-width="5"/>

          <!-- Inner Transit Lock 02 Bulkhead -->
          <rect x="445" y="195" width="145" height="190" rx="14" fill="#20262d" stroke="#475569" stroke-width="4"/>
          <circle cx="517" cy="290" r="30" fill="none" stroke="#64748b" stroke-width="4"/>
          <line x1="495" y1="290" x2="539" y2="290" stroke="#64748b" stroke-width="3"/>
          <line x1="517" y1="268" x2="517" y2="312" stroke="#64748b" stroke-width="3"/>
          <circle cx="517" cy="175" r="7" fill="${state.r2ValveSolved ? '#34d399' : '#f59e0b'}" class="flicker-lamp"/>

          <!-- Slatted Steel Floor Grating -->
          <polygon points="40,450 180,385 650,385 760,450" fill="#181c20" stroke="#2f3740" stroke-width="2"/>

          <!-- High-Pressure Steam Manifold & Gauges -->
          <g stroke="#5c4338" stroke-width="10" stroke-linecap="round">
            <line x1="85" y1="70" x2="85" y2="410"/>
            <line x1="85" y1="175" x2="225" y2="175"/>
            <line x1="85" y1="265" x2="225" y2="265"/>
            <line x1="155" y1="135" x2="155" y2="325"/>
          </g>
          <circle cx="115" cy="175" r="15" fill="#271c19" stroke="#d97706" stroke-width="3"/>
          <circle cx="155" cy="265" r="15" fill="#271c19" stroke="#38bdf8" stroke-width="3"/>
          <circle cx="205" cy="175" r="15" fill="#271c19" stroke="#eab308" stroke-width="3"/>

          <!-- Dual Pressure Dials -->
          <circle cx="125" cy="122" r="22" fill="#e2e8f0" stroke="#334155" stroke-width="4"/>
          <line id="svg-dial-1" x1="125" y1="122" x2="${state.r2ValveSolved ? 125 : 138}" y2="105" stroke="${dialCol}" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="185" cy="122" r="22" fill="#e2e8f0" stroke="#334155" stroke-width="4"/>
          <line id="svg-dial-2" x1="185" y1="122" x2="${state.r2ValveSolved ? 185 : 197}" y2="105" stroke="${dialCol}" stroke-width="2.5" stroke-linecap="round"/>

          <!-- Hissing Steam Puffs -->
          ${!state.r2ValveSolved ? `
            <g fill="#cbd5e1">
              <circle cx="155" cy="125" r="10" class="steam-puff"/>
              <circle cx="162" cy="115" r="14" class="steam-puff" style="animation-delay:0.6s"/>
              <circle cx="148" cy="110" r="12" class="steam-puff" style="animation-delay:1.2s"/>
            </g>
          ` : ''}

          <!-- Gatekeeper Marcus "Cletus" Vance -->
          <g transform="translate(295, 155)">
            <path d="M-38,72 Q0,55 40,72 L52,185 L-48,185 Z" fill="#3f4636" stroke="#262b20" stroke-width="2"/>
            <rect x="-22" y="88" width="46" height="96" rx="4" fill="#283848"/>
            <circle cx="2" cy="36" r="24" fill="#c59b7d"/>
            <path d="M-22,28 Q2,2 26,28 Z" fill="#1e2428"/>
            <path d="M-18,40 Q2,76 22,40 Q12,56 -18,40 Z" fill="#6b7280"/>
            <line x1="-10" y1="30" x2="-4" y2="48" stroke="#f8fafc" stroke-width="1.8" opacity="0.8"/>
            <rect x="-24" y="185" width="20" height="44" rx="4" fill="#27221e" stroke="#574c43" stroke-width="1.5"/>
            <rect x="6" y="185" width="20" height="44" rx="4" fill="#27221e" stroke="#574c43" stroke-width="1.5"/>
            <rect x="26" y="108" width="18" height="24" rx="3" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
            <rect x="-46" y="120" width="9" height="95" rx="2" fill="#64748b" stroke="#1e293b" stroke-width="1.5"/>
            <path d="M-52,115 L-34,115 L-34,132 L-52,128 Z" fill="#475569"/>
          </g>

          <!-- Interactive Clue Hotspots -->
          ${renderHotspot(252, 315, 'wrench', "Cletus's Micrometer Pipe Wrench", state.clues)}
          ${renderHotspot(298, 365, 'boots', 'Navy Ladder-Laced Boots', state.clues)}
          ${renderHotspot(330, 275, 'flask', 'Dented Flask & Morse Stanchion', state.clues)}
        </svg>
      `;

    } else if (state.rung === 3) {
      const totalAmps = state.r3Chiller + state.r3Scrubber + state.r3MagRail + state.r3Heater;
      const busColor = state.r3Solved ? '#34d399' : (totalAmps > 100 ? '#ef4444' : '#38bdf8');

      stage.innerHTML = `
        <svg viewBox="0 0 800 450" class="scene-svg" role="img" aria-label="The Munitions Spine arterial gallery with sub-bus conduits and intercom">
          <rect width="800" height="450" fill="#0d1014"/>

          <!-- Deep Perspective Ribbed Concrete Gallery Arches -->
          <path d="M30,450 L30,90 Q400,-15 770,90 L770,450" fill="#181d23" stroke="#2e3742" stroke-width="8"/>
          <path d="M135,410 L135,135 Q400,55 665,135 L665,410" fill="#14181e" stroke="#28303a" stroke-width="6"/>
          <path d="M235,370 L235,175 Q400,115 565,175 L565,370" fill="#101419" stroke="#232a33" stroke-width="5"/>

          <!-- Distant Lower Bulkhead Gate -->
          <rect id="r3-bulkhead-gate" x="335" y="205" width="130" height="135" rx="12" fill="#1c232b" stroke="${busColor}" stroke-width="3"/>
          <circle id="r3-bulkhead-ring" cx="400" cy="272" r="24" fill="none" stroke="${busColor}" stroke-width="3"/>

          <!-- Overhead Cool-White Industrial LED Strips -->
          <line x1="400" y1="42" x2="400" y2="75" stroke="#e2e8f0" stroke-width="10" stroke-linecap="round"/>
          <line x1="400" y1="102" x2="400" y2="128" stroke="#cbd5e1" stroke-width="7" stroke-linecap="round"/>
          <line x1="400" y1="150" x2="400" y2="168" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>

          <!-- Color-Coded High-Voltage Sub-Bus Conduits -->
          <g fill="none" stroke-width="5">
            <path d="M755,155 L560,215" stroke="#38bdf8"/>
            <path d="M755,175 L560,228" stroke="#34d399"/>
            <path d="M755,195 L560,241" stroke="#f59e0b"/>
            <path id="r3-heater-conduit" d="M755,215 L560,254" stroke="${state.r3Heater === 0 ? '#334155' : '#fb7185'}"/>
          </g>

          <!-- Sloped Floor & Narrow-Gauge Munitions Rail Tracks -->
          <polygon points="30,450 235,340 565,340 770,450" fill="#171b20"/>
          <line x1="250" y1="450" x2="365" y2="340" stroke="#94a3b8" stroke-width="4"/>
          <line x1="550" y1="450" x2="435" y2="340" stroke="#94a3b8" stroke-width="4"/>
          <g stroke="#334155" stroke-width="3">
            <line x1="235" y1="432" x2="565" y2="432"/>
            <line x1="275" y1="402" x2="525" y2="402"/>
            <line x1="312" y1="375" x2="488" y2="375"/>
            <line x1="345" y1="352" x2="455" y2="352"/>
          </g>

          <!-- Rusted Wall Intercom Box -->
          <rect x="108" y="215" width="54" height="72" rx="5" fill="#2b2623" stroke="#78716c" stroke-width="2.5"/>
          <circle cx="135" cy="242" r="13" fill="#1c1917" stroke="#a8a29e" stroke-width="1.5"/>
          <circle cx="135" cy="272" r="4" fill="#f59e0b" class="flicker-lamp"/>

          <!-- Interactive Clue Hotspots -->
          ${renderHotspot(135, 245, 'intercom', 'Rusted Wall Intercom & Song Cipher', state.clues)}
          ${renderHotspot(670, 190, 'conduit', 'Color-Coded Sub-Bus Trunking', state.clues)}
        </svg>
      `;

    } else if (state.rung === 4) {
      const hatchReady = state.r4Step >= 3 || state.r4VentedSelfish;
      const statusCol = hatchReady ? '#34d399' : (state.r4AlarmActive ? '#ef4444' : '#f59e0b');
      const wheelDeg = state.r4WheelTurns * 60;

      stage.innerHTML = `
        <svg viewBox="0 0 800 450" class="scene-svg" role="img" aria-label="Pressure lock chamber with hydraulic isolation springs and submarine dogging wheel">
          <rect width="800" height="450" fill="#0b0e12"/>

          <!-- Bedrock Suspension Chamber & Isolation Coils -->
          <rect x="45" y="40" width="120" height="330" rx="8" fill="#151a21" stroke="#2d3748" stroke-width="3"/>
          <rect x="635" y="40" width="120" height="330" rx="8" fill="#151a21" stroke="#2d3748" stroke-width="3"/>

          <!-- Giant Helical Isolation Springs -->
          <g stroke="${state.r4Step >= 1 ? '#38bdf8' : '#64748b'}" stroke-width="9" fill="none" stroke-linecap="round">
            <path d="M70,85 L140,110 L70,135 L140,160 L70,185 L140,210 L70,235 L140,260 L70,285"/>
            <path d="M660,85 L730,110 L660,135 L730,160 L660,185 L730,210 L660,235 L730,260 L660,285"/>
          </g>

          <!-- Frame-4 Sump Pit Grating & Water Level -->
          <rect x="140" y="382" width="520" height="58" fill="#0c1926" stroke="#1e293b" stroke-width="2"/>
          <rect x="144" y="${state.r4Step >= 2 ? 418 : 392}" width="512" height="${state.r4Step >= 2 ? 20 : 46}" fill="${state.r4VentedSelfish ? '#7f1d1d' : '#0369a1'}" opacity="0.55"/>

          <!-- Heavy Circular Submarine Pressure Bulkhead -->
          <circle cx="400" cy="220" r="145" fill="#1e252e" stroke="#475569" stroke-width="10"/>
          <circle cx="400" cy="220" r="118" fill="#262f3a" stroke="${statusCol}" stroke-width="4"/>

          <!-- Status Beacon Above Hatch -->
          <circle cx="400" cy="52" r="10" fill="${statusCol}" class="${state.r4AlarmActive ? 'flicker-lamp' : ''}"/>

          <!-- Clickable & Keyboard-Accessible Submarine Dogging Wheel -->
          <g id="dogging-wheel-group"
             onclick="BunkerGame.turnDoggingWheel()"
             onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();BunkerGame.turnDoggingWheel();}"
             tabindex="0"
             role="button"
             aria-label="${hatchReady ? 'Spin submarine dogging wheel' : 'Submarine dogging wheel (locked until equalized)'}"
             style="transform: rotate(${wheelDeg}deg)"
             class="svg-wheel">
            <circle cx="400" cy="220" r="62" fill="transparent"/>
            <circle cx="400" cy="220" r="56" fill="none" stroke="${hatchReady ? '#fbbf24' : '#94a3b8'}" stroke-width="9"/>
            <line x1="344" y1="220" x2="456" y2="220" stroke="${hatchReady ? '#fbbf24' : '#94a3b8'}" stroke-width="7"/>
            <line x1="400" y1="164" x2="400" y2="276" stroke="${hatchReady ? '#fbbf24' : '#94a3b8'}" stroke-width="7"/>
            <line x1="361" y1="181" x2="439" y2="259" stroke="${hatchReady ? '#fbbf24' : '#94a3b8'}" stroke-width="5"/>
            <circle cx="400" cy="220" r="16" fill="#0f172a" stroke="${hatchReady ? '#fbbf24' : '#cbd5e1'}" stroke-width="4"/>
            <title>${hatchReady ? 'Click to spin Submarine Dogging Wheel!' : 'Equalize pressure first to unlock wheel'}</title>
          </g>

          <!-- Bulkhead Comms Box -->
          <rect x="568" y="195" width="46" height="62" rx="6" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
          <circle cx="591" cy="218" r="10" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>

          <!-- Interactive Clue Hotspots -->
          ${renderHotspot(105, 175, 'springs', 'Massif Hydraulic Isolation Springs', state.clues)}
          ${renderHotspot(591, 222, 'commslip', 'Bulkhead Intercom Drawl Slip', state.clues)}
        </svg>
      `;

    } else if (state.rung === 5 && state.endingType === 'sanctuary') {
      stage.innerHTML = `
        <svg viewBox="0 0 800 450" class="scene-svg" role="img" aria-label="Deep Core Sanctuary warm cedar-paneled lounge with hydroponics, library, and Chief Vance">
          <defs>
            <linearGradient id="warmVault" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#4a3528"/>
              <stop offset="100%" stop-color="#281c16"/>
            </linearGradient>
            <linearGradient id="ribGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#fde68a" stop-opacity="0.7"/>
              <stop offset="50%" stop-color="#fffbeb" stop-opacity="0.98"/>
              <stop offset="100%" stop-color="#fde68a" stop-opacity="0.7"/>
            </linearGradient>
          </defs>

          <rect width="800" height="450" fill="url(#warmVault)"/>

          <!-- Glowing Curved Overhead Light Ribs -->
          <path d="M30,450 L30,180 A370,165 0 0 1 770,180 L770,450" fill="#36261e" stroke="#7c5338" stroke-width="12"/>
          <path d="M55,180 A345,150 0 0 1 745,180" fill="none" stroke="url(#ribGlow)" stroke-width="7"/>
          <path d="M135,205 A265,120 0 0 1 665,205" fill="none" stroke="url(#ribGlow)" stroke-width="6"/>
          <path d="M210,228 A190,92 0 0 1 590,228" fill="none" stroke="url(#ribGlow)" stroke-width="5"/>

          <!-- Rear Rounded Bulkhead Portal -->
          <rect x="335" y="218" width="130" height="122" rx="22" fill="#46372f" stroke="#d49653" stroke-width="3"/>
          <rect x="358" y="238" width="84" height="102" rx="14" fill="#2c353d" stroke="#94a3b8" stroke-width="2"/>

          <!-- Recessed Hydroponic Herb Alcoves -->
          <rect x="62" y="165" width="130" height="46" rx="10" fill="#1e2b20" stroke="#fbbf24" stroke-width="2"/>
          <g fill="#4ade80">
            <circle cx="85" cy="195" r="11"/><circle cx="105" cy="190" r="13"/><circle cx="130" cy="194" r="12"/><circle cx="155" cy="191" r="11"/><circle cx="174" cy="196" r="9"/>
          </g>
          <rect x="608" y="165" width="130" height="46" rx="10" fill="#1e2b20" stroke="#fbbf24" stroke-width="2"/>
          <g fill="#4ade80">
            <circle cx="628" cy="195" r="10"/><circle cx="650" cy="190" r="13"/><circle cx="676" cy="193" r="12"/><circle cx="702" cy="191" r="11"/><circle cx="720" cy="196" r="9"/>
          </g>

          <!-- Floor-to-Ceiling Physical Bookshelves -->
          <rect x="52" y="222" width="135" height="150" rx="6" fill="#291a12" stroke="#7c5338" stroke-width="3"/>
          <g stroke-width="7">
            <line x1="65" y1="235" x2="65" y2="262" stroke="#c2410c"/><line x1="76" y1="238" x2="76" y2="262" stroke="#0284c7"/><line x1="88" y1="234" x2="88" y2="262" stroke="#d97706"/><line x1="102" y1="236" x2="102" y2="262" stroke="#15803d"/><line x1="116" y1="235" x2="116" y2="262" stroke="#be185d"/>
            <line x1="65" y1="278" x2="65" y2="306" stroke="#eab308"/><line x1="78" y1="276" x2="78" y2="306" stroke="#7e22ce"/><line x1="92" y1="280" x2="92" y2="306" stroke="#0f766e"/><line x1="108" y1="275" x2="108" y2="306" stroke="#b91c1c"/>
          </g>

          <!-- LCARS Wall Telemetry Display -->
          <rect x="612" y="228" width="132" height="78" rx="12" fill="#0c0a09" stroke="#f59e0b" stroke-width="3"/>
          <path d="M622,240 L655,240 L655,294 L622,294 Z" fill="#f59e0b" opacity="0.85"/>
          <rect x="664" y="242" width="68" height="12" rx="6" fill="#c87d92"/>
          <rect x="664" y="260" width="52" height="10" rx="5" fill="#38bdf8"/>
          <rect x="664" y="276" width="62" height="10" rx="5" fill="#fbbf24"/>

          <!-- Cedar & Chicory Galley Bar -->
          <rect x="210" y="268" width="108" height="68" rx="8" fill="#5c3a24" stroke="#d49653" stroke-width="2"/>
          <rect x="228" y="250" width="18" height="18" rx="3" fill="#cbd5e1"/>
          <ellipse cx="275" cy="262" rx="16" ry="7" fill="#d97706"/>

          <!-- Warm Woven Rug & Curved Lounge Sofas -->
          <polygon points="40,450 185,345 615,345 760,450" fill="#3b261d"/>
          <ellipse cx="400" cy="402" rx="225" ry="42" fill="#7c2d36" stroke="#d49653" stroke-width="2" opacity="0.8"/>

          <path d="M215,388 Q230,338 395,338 Q565,338 585,388 L555,408 Q535,368 395,368 Q265,368 245,408 Z" fill="#b06375" stroke="#dca15d" stroke-width="2.5"/>
          <rect x="332" y="382" width="136" height="36" rx="14" fill="#8c5835" stroke="#f2a65a" stroke-width="2"/>
          <circle cx="375" cy="396" r="6" fill="#fef3c7"/>
          <circle cx="422" cy="396" r="6" fill="#fef3c7"/>

          <!-- Chief Marcus Vance Welcoming You -->
          <g transform="translate(495, 275)">
            <circle cx="0" cy="18" r="14" fill="#d2a88a"/>
            <path d="M-11,22 Q0,36 11,22 Z" fill="#9ca3af"/>
            <rect x="-18" y="33" width="36" height="54" rx="8" fill="#1e3a5f" stroke="#fbbf24" stroke-width="1.5"/>
            <rect x="-26" y="50" width="10" height="14" rx="2" fill="#fef3c7"/>
          </g>

          <!-- Interactive Sanctuary Lore Hotspots -->
          ${renderHotspot(125, 188, 'lounge_hydro', 'Recessed Hydroponic Herb Alcoves', state.clues)}
          ${renderHotspot(115, 285, 'lounge_books', 'Floor-to-Ceiling Physical Library', state.clues)}
          ${renderHotspot(678, 266, 'lounge_lcars', 'Closed-Loop LCARS Telemetry', state.clues)}
          ${renderHotspot(264, 282, 'lounge_galley', 'Cedar & Chicory Galley Counter', state.clues)}
        </svg>
      `;

    } else {
      // RUNG 5 LOCKOUT BRANCH: LATERAL QUARANTINE CASEMATE (-92m)
      stage.innerHTML = `
        <svg viewBox="0 0 800 450" class="scene-svg" role="img" aria-label="Lateral quarantine casemate with sealed red bulkhead">
          <rect width="800" height="450" fill="#0c0d10"/>
          <rect x="70" y="55" width="660" height="340" rx="10" fill="#171a20" stroke="#7f1d1d" stroke-width="5"/>
          <rect x="295" y="115" width="210" height="250" rx="14" fill="#1f242c" stroke="#ef4444" stroke-width="4"/>
          <circle cx="400" cy="225" r="46" fill="#111418" stroke="#ef4444" stroke-width="5"/>
          <line x1="368" y1="193" x2="432" y2="257" stroke="#ef4444" stroke-width="6"/>
          <line x1="432" y1="193" x2="368" y2="257" stroke="#ef4444" stroke-width="6"/>
          <text x="400" y="94" text-anchor="middle" fill="#f87171" font-family="monospace" font-size="16" font-weight="bold">
            SANCTUARY ACCESS DENIED // LATERAL HOLDING BAY
          </text>
        </svg>
      `;
    }
  }

  root.BunkerScenes = {
    renderViewportSVG,
    updateHotspotVisual,
    updateRung1SceneInPlace,
    updateRung1Sweep,
    updateRung2Needles,
    updateRung3ConduitInPlace,
    updateRung4WheelInPlace
  };
})(window);
