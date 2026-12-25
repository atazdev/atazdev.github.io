(function (root) {
  'use strict';

  const {
    TRIVIA_SECTORS,
    TRIVIA_BANK,
    CHECKPOINT_FRAMES,
    RUNGS,
    CLUE_DB,
    MAX_APTITUDE,
    MAX_CHARACTER
  } = root.BunkerData;

  const AudioEngine = root.BunkerAudio;
  const Scenes = root.BunkerScenes;

  const SAVE_KEY = 'bunker_clearance_save_v2';

  let state = {};
  let tickLoop = null;
  let countdownLoop = null;
  let r4WheelLaunching = false;

  // =========================================================================
  // STATE & LOCAL STORAGE PERSISTENCE
  // =========================================================================
  function createDefaultState(preserveSector) {
    const chosenSector = preserveSector || (state && state.selectedSector) || 'all';
    return {
      rung: 1,
      missionStarted: Boolean(preserveSector),
      selectedSector: chosenSector,

      // Three Core Gatekeeper Metrics
      aptitude: 1,
      character: 2,
      triviaCorrect: 0,
      triviaTotal: 0,
      triviaStreak: 0,
      bestStreak: 0,
      sectorStats: {},
      usedQuestions: [],

      // Active Inter-Rung Trivia Checkpoint Overlay State
      checkpointActive: false,
      checkpointNum: 0,     // 1..4, or 99 for Endless Sanctuary Lounge Trivia
      currentQ: null,       // { sectorId, qKey, qObj, answered, pickedIdx, isCorrect }

      clues: [],
      ledger: [],

      // Rung 1 Trench State
      r1Sector: 0,
      r1StrobeSynced: false,
      r1SweepPos: 50,
      r1SweepDir: 1,
      r1AlertMsg: "Wait for the turret sensor beam to sweep into the center green blind-spot—or inspect the perimeter for a harmonic override.",

      // Rung 2 Cletus & Steam Manifold State
      r2DialogueDone: false,
      r2DialogueChoice: null,
      r2DialogueReply: "",
      r2Inlet: 80,      // Target: 60
      r2Bleed: 10,      // Target: 80
      r2Bypass: 25,     // Target: 70
      r2ValveSolved: false,

      // Rung 3 Munitions Spine Conduit Router State
      r3Chiller: 20,    // Target: 40A
      r3Scrubber: 15,   // Target: 35A
      r3MagRail: 40,    // Target: 15A
      r3Heater: 25,     // Target: 0A
      r3Solved: false,

      // Rung 4 Pressure Lock & Sump State
      r4AlarmActive: true,
      r4Timer: 45,
      r4Step: 0,
      r4VentedSelfish: false,
      r4WheelTurns: 0,
      r4SurgeMsg: "",

      // Rung 5 Ending Branch
      endingType: null  // 'sanctuary' or 'lockout'
    };
  }

  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      const el = document.getElementById('save-indicator');
      if (el) el.textContent = 'Progress auto-saved locally';
    } catch (_) {
      // Ignore storage quota or private-browsing errors cleanly
    }
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || typeof parsed.rung !== 'number') return null;
      if (parsed.rung < 1 || parsed.rung > 5) return null;
      const merged = Object.assign(createDefaultState(false), parsed);
      // Validate currentQ if checkpoint was active
      if (merged.checkpointActive && (!merged.currentQ || !merged.currentQ.qObj)) {
        merged.checkpointActive = false;
        merged.currentQ = null;
      }
      return merged;
    } catch (_) {
      return null;
    }
  }

  function clearSavedProgress() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (_) {}
  }

  // =========================================================================
  // TRIVIA ENGINE
  // =========================================================================
  function drawTriviaQuestion(targetTier, overrideSector) {
    const concreteSectors = ['trek', 'milhist', 'weather', 'subnaval', 'scifilit', 'cinema'];
    let sec = overrideSector || state.selectedSector;
    if (sec === 'all' || !TRIVIA_BANK[sec]) {
      sec = concreteSectors[Math.floor(Math.random() * concreteSectors.length)];
    }

    const pool = TRIVIA_BANK[sec] || TRIVIA_BANK.trek;
    let candidates = pool.filter((_, idx) => !state.usedQuestions.includes(sec + ':' + idx));

    if (candidates.length === 0) {
      state.usedQuestions = state.usedQuestions.filter(k => !k.startsWith(sec + ':'));
      candidates = pool.slice();
    }

    // Prefer closest tier, with slight randomization among equal-distance tiers
    candidates.sort((a, b) => {
      const diff = Math.abs(a.tier - targetTier) - Math.abs(b.tier - targetTier);
      return diff !== 0 ? diff : (Math.random() - 0.5);
    });

    const chosen = candidates[0];
    const origIdx = pool.indexOf(chosen);
    const qKey = sec + ':' + origIdx;
    state.usedQuestions.push(qKey);

    return {
      sectorId: sec,
      qKey,
      qObj: chosen,
      answered: false,
      pickedIdx: null,
      isCorrect: false
    };
  }

  function releaseUnansweredQuestion() {
    if (state.currentQ && !state.currentQ.answered && state.currentQ.qKey) {
      const idx = state.usedQuestions.lastIndexOf(state.currentQ.qKey);
      if (idx !== -1) state.usedQuestions.splice(idx, 1);
    }
  }

  function updateTriviaHud() {
    const secEl = document.getElementById('hud-sector-name');
    const scoreEl = document.getElementById('hud-trivia-score');
    if (!secEl || !scoreEl) return;
    const found = TRIVIA_SECTORS.find(s => s.id === state.selectedSector) || TRIVIA_SECTORS[0];
    secEl.textContent = `${found.icon} ${found.short}`;
    scoreEl.textContent = `TRIVIA: ${state.triviaCorrect}/${state.triviaTotal}`;
  }

  function selectMissionSector(secId) {
    state.selectedSector = secId;
    AudioEngine.playUiClick(580, 0.06);
    updateTriviaHud();
    renderDeck();
    saveProgress();
  }

  function beginMissionDescent() {
    state.missionStarted = true;
    AudioEngine.playUiClick(740, 0.1, 'triangle');
    updateTriviaHud();
    renderDeck();
    saveProgress();
  }

  function launchTriviaCheckpoint(cpNumber, customSector) {
    closeInspect();
    r4WheelLaunching = false;
    state.checkpointActive = true;
    state.checkpointNum = cpNumber;
    const tier = cpNumber === 99 ? (Math.floor(Math.random() * 4) + 1) : cpNumber;
    state.currentQ = drawTriviaQuestion(tier, customSector);

    AudioEngine.playIntercomChirp();
    updateTriviaHud();
    renderCrossSection();
    renderDeck();
    saveProgress();
  }

  function switchCheckpointSector(newSecId) {
    state.selectedSector = newSecId;
    if (state.checkpointActive && state.currentQ && !state.currentQ.answered) {
      releaseUnansweredQuestion();
      const tier = state.checkpointNum === 99 ? (Math.floor(Math.random() * 4) + 1) : state.checkpointNum;
      state.currentQ = drawTriviaQuestion(tier, newSecId === 'all' ? null : newSecId);
    }
    AudioEngine.playUiClick(540, 0.05);
    updateTriviaHud();
    renderDeck();
    saveProgress();
  }

  function submitTriviaAnswer(optIdx) {
    if (!state.currentQ || state.currentQ.answered) return;
    const cq = state.currentQ;
    cq.answered = true;
    cq.pickedIdx = optIdx;
    cq.isCorrect = (optIdx === cq.qObj.ans);

    state.triviaTotal++;
    if (!state.sectorStats[cq.sectorId]) {
      state.sectorStats[cq.sectorId] = { right: 0, total: 0 };
    }
    state.sectorStats[cq.sectorId].total++;

    const secMeta = TRIVIA_SECTORS.find(s => s.id === cq.sectorId);
    const secLabel = secMeta ? secMeta.short : cq.sectorId.toUpperCase();

    if (cq.isCorrect) {
      state.triviaCorrect++;
      state.triviaStreak++;
      if (state.triviaStreak > state.bestStreak) state.bestStreak = state.triviaStreak;
      state.sectorStats[cq.sectorId].right++;

      if (state.checkpointNum <= 4) {
        state.ledger.push(`Nailed Checkpoint #${state.checkpointNum} [${secLabel}] query under interrogation.`);
      }
      AudioEngine.playSuccessChime();
    } else {
      state.triviaStreak = 0;
      if (state.checkpointNum <= 4) {
        state.ledger.push(`Stumbled on Checkpoint #${state.checkpointNum} [${secLabel}] trivia challenge.`);
      }
      AudioEngine.playErrorBuzz();
    }

    updateTriviaHud();
    renderDeck();
    saveProgress();
  }

  function completeCheckpointAndDescend() {
    const nextRung = state.checkpointNum + 1;
    state.checkpointActive = false;
    state.currentQ = null;
    goToRung(nextRung);
  }

  function nextEndlessLoungeQuestion(secOverride) {
    if (typeof secOverride === 'string') {
      state.selectedSector = secOverride || 'all';
    }
    releaseUnansweredQuestion();
    state.checkpointActive = true;
    state.checkpointNum = 99;
    const effectiveSector = state.selectedSector === 'all' ? null : state.selectedSector;
    state.currentQ = drawTriviaQuestion(Math.floor(Math.random() * 4) + 1, effectiveSector);
    AudioEngine.playUiClick(780, 0.07, 'sine');
    updateTriviaHud();
    renderDeck();
    saveProgress();
  }

  function exitEndlessLoungeMode() {
    releaseUnansweredQuestion();
    state.checkpointActive = false;
    state.currentQ = null;
    AudioEngine.playUiClick(520, 0.06);
    renderDeck();
    saveProgress();
  }

  // =========================================================================
  // AUDIO TOGGLE BRIDGE
  // =========================================================================
  function toggleAudio() {
    const enabled = AudioEngine.toggleAudio(state);
    const btn = document.getElementById('audio-btn');
    const icon = document.getElementById('audio-icon');
    const label = document.getElementById('audio-label');
    if (icon) icon.textContent = enabled ? '🔊' : '🔇';
    if (label) label.textContent = enabled ? 'AUDIO: ON' : 'AUDIO: OFF';
    if (btn) btn.setAttribute('aria-pressed', String(enabled));
  }

  // =========================================================================
  // CLUE & NOTEBOOK MANAGEMENT
  // =========================================================================
  function inspectClue(clueId) {
    const item = CLUE_DB[clueId];
    if (!item) return;
    AudioEngine.playUiClick(680, 0.07, 'sine');

    const box = document.getElementById('inspect-box');
    document.getElementById('inspect-title').textContent = 'SCANNER // ' + item.title;
    document.getElementById('inspect-text').textContent = item.desc;
    box.classList.remove('hidden');

    if (!state.clues.includes(clueId)) {
      state.clues.push(clueId);
      Scenes.updateHotspotVisual(clueId);

      if (clueId === 'strobe') {
        state.r1StrobeSynced = true;
        state.aptitude += 1;
        state.ledger.push("Spotted the 1.4 Hz perimeter strobe harmonic to widen the turret sweep blind-spot.");
      }
      if (clueId === 'wrench' || clueId === 'boots' || clueId === 'flask') {
        const cletusClues = ['wrench', 'boots', 'flask'].filter(c => state.clues.includes(c)).length;
        if (cletusClues === 2) {
          state.aptitude += 1;
          state.character += 1;
          state.ledger.push("Saw right through my 'Cletus' moonshiner disguise—micrometer wrench, Navy boot-lacing, and Morse taps.");
        }
      }
      if (clueId === 'intercom') {
        state.ledger.push("Listened closely enough to decode the sub-bus amperage targets hidden inside my moonshiner tune.");
      }

      renderNotebook();
      if (state.rung === 1 || state.rung === 2 || state.rung === 5) renderDeck();
      saveProgress();
    }
  }

  function closeInspect() {
    const box = document.getElementById('inspect-box');
    if (box) box.classList.add('hidden');
  }

  function renderNotebook() {
    const container = document.getElementById('notebook-entries');
    const counter = document.getElementById('clue-counter');
    if (!container || !counter) return;

    counter.textContent = `${state.clues.length} ${state.clues.length === 1 ? 'CLUE' : 'CLUES'}`;

    if (state.clues.length === 0) {
      container.innerHTML = `
        <div class="notebook-empty">
          Click pulsing amber targets in the viewport to log field observations.
        </div>`;
      return;
    }

    container.innerHTML = state.clues.slice().reverse().map(cid => {
      const c = CLUE_DB[cid];
      if (!c) return '';
      return `
        <div class="clue-item">
          <div class="clue-title">${c.title}</div>
          <div class="clue-note">${c.note}</div>
        </div>
      `;
    }).join('');
  }

  // =========================================================================
  // CROSS-SECTION SIDEBAR RENDERER
  // =========================================================================
  function renderCrossSection() {
    const marker = document.getElementById('map-marker-group');
    const currentRungObj = RUNGS[state.rung - 1];
    if (marker && currentRungObj) {
      marker.setAttribute('transform', `translate(${currentRungObj.marker[0]}, ${currentRungObj.marker[1]})`);
    }

    const sancBox = document.getElementById('map-sanctuary-box');
    if (sancBox) {
      if (state.rung === 5 && state.endingType === 'sanctuary') {
        sancBox.setAttribute('fill', '#6b4423');
        sancBox.setAttribute('stroke', '#fbbf24');
      } else {
        sancBox.setAttribute('fill', '#2c221e');
        sancBox.setAttribute('stroke', '#8c6239');
      }
    }

    const listEl = document.getElementById('rung-list');
    if (!listEl) return;

    listEl.innerHTML = RUNGS.map(r => {
      const isCurrent = r.id === state.rung;
      const isPassed = r.id < state.rung;
      let rowClass = 'rung-row';
      let statusIcon = '🔒';

      if (isCurrent) {
        rowClass = 'rung-row rung-row--current';
        statusIcon = state.checkpointActive && state.checkpointNum <= 4 ? '📻' : '▶';
      } else if (isPassed) {
        rowClass = 'rung-row rung-row--passed';
        statusIcon = '✓';
      }

      const cpChip = r.id < 5
        ? `<div class="cp-chip ${
            state.checkpointActive && state.checkpointNum === r.id
              ? 'cp-chip--live'
              : r.id < state.rung
                ? 'cp-chip--done'
                : ''
          }">
            <span>↳ Cletus Trivia Gate #${r.id}</span>
            <span>${r.id < state.rung ? 'CLEARED' : (state.checkpointActive && state.checkpointNum === r.id ? 'LIVE' : 'PENDING')}</span>
          </div>`
        : '';

      return `
        <div>
          <div class="${rowClass}">
            <div class="rung-name">
              <span aria-hidden="true">${statusIcon}</span>
              <span>${r.name}</span>
            </div>
            <span>${r.depth}</span>
          </div>
          ${cpChip}
        </div>
      `;
    }).join('');
  }

  // =========================================================================
  // REAL-TIME SIMULATED MANIFOLD PSI & LIVE GAME LOOPS
  // =========================================================================
  function computeManifoldPsi() {
    if (state.r2ValveSolved) return 105;
    const errInlet = Math.abs(state.r2Inlet - 60);
    const errBleed = Math.abs(state.r2Bleed - 80);
    const errBypass = Math.abs(state.r2Bypass - 70);
    const totalError = errInlet + errBleed + errBypass;
    return Math.round(105 + totalError * 1.15);
  }

  function startLoops() {
    if (tickLoop) clearInterval(tickLoop);
    tickLoop = setInterval(() => {
      if (state.rung === 1 && state.missionStarted && !state.checkpointActive && state.r1Sector < 3) {
        const speed = state.r1StrobeSynced ? 1.7 : 2.9;
        state.r1SweepPos += state.r1SweepDir * speed;
        if (state.r1SweepPos >= 96) { state.r1SweepPos = 96; state.r1SweepDir = -1; }
        if (state.r1SweepPos <= 4)  { state.r1SweepPos = 4;  state.r1SweepDir = 1; }
        updateRung1Telemetry();
      }
      if (state.rung === 2 && !state.checkpointActive && !state.r2ValveSolved) {
        Scenes.updateRung2Needles(computeManifoldPsi());
      }
    }, 45);

    if (countdownLoop) clearInterval(countdownLoop);
    countdownLoop = setInterval(() => {
      if (state.rung === 4 && !state.checkpointActive && state.r4AlarmActive && state.r4Timer > 0) {
        state.r4Timer--;
        const timerEl = document.getElementById('r4-timer-val');
        if (timerEl) timerEl.textContent = state.r4Timer + 's';
        if (state.r4Timer === 0) {
          state.r4Timer = 35;
          state.r4Step = 0;
          state.aptitude = Math.max(0, state.aptitude - 1);
          state.r4SurgeMsg = '⚠ Sump back-pressure surge tripped the hydraulic locks! Sequence reset to Step 1.';
          AudioEngine.playErrorBuzz();
          Scenes.renderViewportSVG(document.getElementById('svg-stage'), state);
          renderDeck();
          saveProgress();
        }
      }
    }, 1000);
  }

  // =========================================================================
  // SCENE TRANSITION & THEME CONTROLLER
  // =========================================================================
  function applySceneChrome() {
    const body = document.body;
    const depthVal = document.getElementById('depth-val');
    const rungTag = document.getElementById('rung-tag');
    const sceneTitle = document.getElementById('scene-title');
    const ambientStatus = document.getElementById('ambient-status');
    const headerBadge = document.getElementById('header-badge');
    const headerSub = document.getElementById('header-subtitle');

    if (state.rung === 5 && state.endingType === 'sanctuary') {
      body.classList.add('theme-sanctuary');
      headerBadge.textContent = 'LCARS // CORE-05';
      headerBadge.className = 'header-badge header-badge--sanctuary';
      headerSub.textContent = 'SANCTUARY HABITAT // CLOSED-LOOP LIFE SUPPORT NOMINAL';
    } else {
      body.classList.remove('theme-sanctuary');
      headerBadge.textContent = 'DOUAUMONT-IX';
      headerBadge.className = 'header-badge';
      headerSub.textContent = 'SECTOR CARAPACE // ATMOSPHERIC SEAL: ENGAGED';
    }

    const meta = {
      1: { tag: 'RUNG 01 // SURFACE APPROACH', title: 'THE CARAPACE (0m)', status: 'EXT. TEMP: -28°C // TURRET SWEEP ACTIVE', depth: '0m' },
      2: { tag: 'RUNG 02 // UPPER CASEMATE', title: 'DECONTAMINATION THROAT (-20m)', status: 'MANIFOLD PRESSURE CRITICAL // GATEKEEPER PRESENT', depth: '-20m' },
      3: { tag: 'RUNG 03 // ARTERIAL GALLERY', title: 'THE MUNITIONS SPINE (-50m)', status: 'SUB-BUS OVERLOAD // MAG-RAIL LOCKED', depth: '-50m' },
      4: { tag: 'RUNG 04 // DEEP SUSPENSION', title: 'PRESSURE LOCK & SUMP (-90m)', status: 'ALERT: SUMP BACK-PRESSURE SURGE', depth: '-90m' },
      5: state.endingType === 'sanctuary'
        ? { tag: 'RUNG 05 // DEEP SUBTERRANEAN CORE', title: 'THE SANCTUARY (-130m)', status: 'TEMP: 22.0°C // O2: 21.1% // CEDAR & CHICORY AIRFLOW', depth: '-130m' }
        : { tag: 'RUNG 05 // LATERAL DIVERSION', title: 'QUARANTINE CASEMATE (-92m)', status: 'CLEARANCE DENIED // BULKHEAD SEALED', depth: '-92m' }
    }[state.rung];

    depthVal.textContent = meta.depth;
    rungTag.textContent = meta.tag;
    sceneTitle.textContent = meta.title;
    ambientStatus.textContent = meta.status;
  }

  function goToRung(nextRung, skipAudioClick) {
    closeInspect();
    r4WheelLaunching = false;
    state.rung = nextRung;
    state.checkpointActive = false;
    if (!skipAudioClick) AudioEngine.playUiClick(420, 0.12, 'triangle');

    if (nextRung === 5) {
      const combinedIntellect = state.aptitude + state.triviaCorrect;
      if (state.character >= 2 && !state.r4VentedSelfish && state.aptitude >= 2 && (state.triviaCorrect >= 2 || combinedIntellect >= 6)) {
        state.endingType = 'sanctuary';
      } else {
        state.endingType = 'lockout';
      }
    } else {
      state.endingType = null;
    }

    applySceneChrome();
    updateTriviaHud();
    renderCrossSection();
    Scenes.renderViewportSVG(document.getElementById('svg-stage'), state);
    renderDeck();
    renderNotebook();
    AudioEngine.updateAmbientSoundscape(state);
    saveProgress();
  }

  // =========================================================================
  // INTERACTIVE PUZZLE, SECTOR BRIEFING & TRIVIA CHECKPOINT DECK RENDERER
  // =========================================================================
  function renderTriviaCheckpointDeck() {
    const cq = state.currentQ;
    const isLounge = state.checkpointNum === 99;
    const frame = isLounge
      ? {
          title: 'TEN-FORWARD SANCTUARY // CHICORY COFFEE TRIVIA TABLE',
          speaker: 'CHIEF PETTY OFFICER MARCUS VANCE (USN, RET.)',
          intro: '"Pull up a chair under the light ribs. Back on submarine patrol—and down here at minus-130 meters—keeping sharp minds trading history, physics, film, and starship lore is half of keeping morale alive. Care for another round?"',
          passLine: '"Spot on! Worthy of a bridge officer\'s pin. Pour yourself another splash of chicory roast."',
          failLine: '"Hah—tricky one! Even our archivist missed that over breakfast last week. Check the log note below."'
        }
      : CHECKPOINT_FRAMES[state.checkpointNum];

    const qSecMeta = TRIVIA_SECTORS.find(s => s.id === cq.sectorId) || TRIVIA_SECTORS[0];

    const sectorSwitcherButtons = TRIVIA_SECTORS.map(s => {
      const active = state.selectedSector === s.id;
      const onClickExpr = isLounge
        ? `BunkerGame.nextEndlessLoungeQuestion('${s.id}')`
        : `BunkerGame.switchCheckpointSector('${s.id}')`;
      return `
        <button type="button" onclick="${onClickExpr}"
          ${!isLounge && cq.answered ? 'disabled' : ''}
          class="chip-btn ${active ? 'chip-btn--active' : ''}">
          ${s.icon} ${s.short}
        </button>
      `;
    }).join('');

    const optionButtons = cq.qObj.opts.map((optText, idx) => {
      const letter = ['A', 'B', 'C', 'D'][idx];
      let optClass = 'trivia-opt';
      if (cq.answered) {
        if (idx === cq.qObj.ans) optClass += ' trivia-opt--correct';
        else if (idx === cq.pickedIdx && !cq.isCorrect) optClass += ' trivia-opt--wrong';
        else optClass += ' trivia-opt--dim';
      }
      return `
        <button type="button" onclick="BunkerGame.submitTriviaAnswer(${idx})" ${cq.answered ? 'disabled' : ''} class="${optClass}">
          <span class="trivia-letter">${letter}</span>
          <span>${optText}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="deck-stack">
        <div class="row-between" style="border-bottom: 1px solid rgba(245, 158, 11, 0.3); padding-bottom: 0.65rem;">
          <div>
            <div class="deck-kicker">${frame.title}</div>
            <div class="text-xs text-dim">${frame.speaker}</div>
          </div>
          <div class="row-wrap">
            <span class="status-pill status-pill--cyan">${qSecMeta.icon} ${qSecMeta.short} // TIER ${cq.qObj.tier}</span>
            <span class="status-pill status-pill--warn">STREAK: ${state.triviaStreak}</span>
          </div>
        </div>

        <div class="row-wrap">
          <span class="text-xs text-dim">${isLounge ? 'Draw Next From:' : 'Switch Subject:'}</span>
          ${sectorSwitcherButtons}
        </div>

        <div class="theme-sub deck-subpanel deck-copy deck-quote">
          ${frame.intro}
        </div>

        <div class="theme-sub deck-subpanel deck-subpanel--amber">
          <div class="trivia-question">${cq.qObj.q}</div>
          <div class="choice-grid">
            ${optionButtons}
          </div>

          ${cq.answered ? `
            <div class="trivia-feedback ${cq.isCorrect ? 'trivia-feedback--ok' : 'trivia-feedback--miss'}">
              <div class="font-bold ${cq.isCorrect ? 'text-ok' : 'text-amber'}">
                ${cq.isCorrect ? '✓ VERIFIED — ' : '✕ MISSED — '} ${cq.isCorrect ? frame.passLine : frame.failLine}
              </div>
              <p>${cq.qObj.explain}</p>
            </div>

            <div class="row-between" style="margin-top: 0.9rem;">
              <span class="text-xs text-dim">Checkpoint Record: <strong class="text-strong">${state.triviaCorrect} / ${state.triviaTotal}</strong> correct</span>
              ${isLounge ? `
                <div class="row-wrap">
                  <button type="button" onclick="BunkerGame.exitEndlessLoungeMode()" class="btn btn-pill btn-amber-soft">
                    ← BACK TO DOSSIER
                  </button>
                  <button type="button" onclick="BunkerGame.nextEndlessLoungeQuestion()" class="btn btn-pill btn-primary">
                    ☕ NEXT COFFEE QUESTION
                  </button>
                </div>
              ` : `
                <button type="button" onclick="BunkerGame.completeCheckpointAndDescend()" class="btn btn-success">
                  ⬇ UNLOCK RUNG 0${state.checkpointNum + 1} (${RUNGS[state.checkpointNum].depth})
                </button>
              `}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderDeck() {
    const deck = document.getElementById('interaction-deck');
    if (!deck) return;

    // 0) PRE-DESCENT SECTOR BRIEFING
    if (state.rung === 1 && !state.missionStarted) {
      const cards = TRIVIA_SECTORS.map(sec => {
        const isSel = state.selectedSector === sec.id;
        return `
          <button type="button" onclick="BunkerGame.selectMissionSector('${sec.id}')"
            class="sector-card ${isSel ? 'sector-card--active' : ''}">
            <div class="row-between">
              <span class="sector-card-title">${sec.icon} ${sec.name}</span>
              ${isSel ? '<span class="active-tag">ACTIVE</span>' : ''}
            </div>
            <p class="sector-card-desc">${sec.desc}</p>
          </button>
        `;
      }).join('');

      deck.innerHTML = `
        <div class="deck-stack">
          <div>
            <div class="deck-kicker">SURFACE APPROACH BRIEFING // SELECT KNOWLEDGE CLEARANCE SECTOR</div>
            <p class="deck-copy">
              Beneath Fort Douaumont-IX's cratered ferro-concrete shell lies a rumored closed-loop Sanctuary. To earn passage down all 5 rungs, you must survive tactical &amp; engineering trials <strong class="text-strong">and</strong> pass undercover gatekeeper "Cletus's" trivia interrogations between every bulkhead. Choose your primary subject specialty (you can switch subjects at any intercom gate):
            </p>
          </div>

          <div class="sector-grid">${cards}</div>

          <div class="deck-divider">
            <span class="text-xs text-cyan">Tip: Click pulsing amber targets in every scene to log clues in your Observation Notebook.</span>
            <button id="begin-descent-btn" type="button" onclick="BunkerGame.beginMissionDescent()" class="btn btn-primary">
              ▶ ENTER THE BLAST TRENCH (0m)
            </button>
          </div>
        </div>
      `;
      return;
    }

    // INTER-RUNG CLETUS TRIVIA CHECKPOINT OR LOUNGE TRIVIA
    if (state.checkpointActive && state.currentQ) {
      deck.innerHTML = renderTriviaCheckpointDeck();
      return;
    }

    if (state.rung === 1) {
      const winMin = state.r1StrobeSynced ? 26 : 38;
      const winMax = state.r1StrobeSynced ? 74 : 62;
      const sectorNames = ['OUTER BARBED WIRE', 'SUNKEN TRENCH BRIDGE', 'CASEMATE AIRLOCK', 'AIRLOCK REACHED'];

      deck.innerHTML = `
        <div class="deck-stack">
          <p class="deck-copy">
            Freezing ash whips across the ridge. Twin matte-black 155mm sensor cupolas sweep millimeter-wave targeting cones across the blast trench. Time your sprint across all three trench sectors when the red sweep bar enters the <span class="text-ok font-bold">CENTER BLIND SPOT</span>.
          </p>

          <div class="theme-sub deck-subpanel">
            <div class="row-between text-xs mb-2">
              <span class="font-bold text-amber">SECTOR: ${sectorNames[state.r1Sector]} (${state.r1Sector}/3)</span>
              <span class="${state.r1StrobeSynced ? 'text-cyan font-bold' : 'text-dim'}">
                ${state.r1StrobeSynced ? '⚡ STROBE HARMONIC SYNCED (WIDENED BLIND SPOT)' : 'STANDARD SENSOR WINDOW'}
              </span>
            </div>

            <div class="sweep-track" aria-hidden="true">
              <div style="left:${winMin}%; width:${winMax - winMin}%" class="sweep-safe-zone"></div>
              <div id="r1-sweep-bar" style="left:${state.r1SweepPos}%" class="sweep-bar"></div>
            </div>

            <p id="r1-msg" class="text-xs mb-3">${state.r1AlertMsg}</p>

            ${state.r1Sector < 3 ? `
              <button id="sprint-btn" type="button" onclick="BunkerGame.advanceTrench()" class="btn btn-primary">
                ▶ SPRINT TO NEXT COVER (${state.r1Sector + 1}/3) · [SPACE]
              </button>
            ` : `
              <button id="knock-gate-1-btn" type="button" onclick="BunkerGame.launchTriviaCheckpoint(1)" class="btn btn-success">
                📻 KNOCK ON OUTER CASEMATE SLIT (TRIVIA GATE #1)
              </button>
            `}
          </div>
        </div>
      `;

    } else if (state.rung === 2) {
      const inspectedCount = ['wrench', 'boots', 'flask'].filter(c => state.clues.includes(c)).length;
      const livePsi = computeManifoldPsi();
      const psiClass = state.r2ValveSolved
        ? 'status-pill status-pill--ok'
        : (livePsi <= 135 ? 'status-pill status-pill--warn' : 'status-pill status-pill--danger');
      const psiLabel = state.r2ValveSolved
        ? '105 PSI // STABLE'
        : `${livePsi} PSI // ${livePsi <= 135 ? 'NEAR EQUILIBRIUM' : 'DANGER'}`;

      deck.innerHTML = `
        <div class="deck-stack">
          <div class="theme-sub deck-subpanel">
            <div class="deck-kicker">"CLETUS" // OUTER VESTIBULE SQUATTER</div>
            <p class="deck-copy deck-quote mb-3">
              "Whoa there, snow-rat! Don't touch my shiny pipes! Whole damn spirit-kettle's fixin' to blow sky-high if I turn the wrong wheel... *hic*... Watcha want down in my hole anyhow?"
            </p>

            ${!state.r2DialogueDone ? `
              <div class="choice-grid">
                <button type="button" onclick="BunkerGame.chooseR2Dialogue('respect')" class="choice-btn choice-btn--ok">
                  <span class="font-bold text-ok">[Steady &amp; Respectful]</span> "Easy, friend. Looks like condensate lock on that manifold—mind if I help you bleed the line?"
                </button>
                ${inspectedCount >= 2 ? `
                  <button type="button" onclick="BunkerGame.chooseR2Dialogue('navy')" class="choice-btn choice-btn--cyan">
                    <span class="font-bold text-cyan">[Observant Nod]</span> "Nice micrometer wrench and ladder-laced boots, Chief. Need a hand stabilizing the bypass?"
                  </button>
                ` : ''}
                <button type="button" onclick="BunkerGame.chooseR2Dialogue('bribe')" class="choice-btn">
                  <span class="font-bold text-amber">[Transactional]</span> "Keep your moonshine, old man. Take these ration tins and open the inner transit hatch."
                </button>
                <button type="button" onclick="BunkerGame.chooseR2Dialogue('bully')" class="choice-btn choice-btn--danger">
                  <span class="font-bold text-danger">[Shove &amp; Threaten]</span> "Out of my way, you useless drunk, before I take that wrench off you."
                </button>
              </div>
            ` : `
              <div class="reply-box">${state.r2DialogueReply}</div>
            `}
          </div>

          <div class="theme-sub deck-subpanel">
            <div class="row-between mb-2">
              <span class="deck-kicker" style="margin:0;">STEAM MANIFOLD STABILIZER</span>
              <span id="r2-psi-readout" class="${psiClass}">${psiLabel}</span>
            </div>
            <p class="text-xs text-dim mb-3">
              Throttle the <strong class="text-strong">Inlet to 60%</strong>, open the <strong class="text-strong">Condensate Bleed to 80%</strong>, and align the <strong class="text-strong">Bypass Regulator to 70%</strong>.
            </p>

            <div class="slider-grid-3">
              <div class="slider-box">
                <div class="slider-label-row"><label for="slider-inlet">Inlet Valve</label><span id="val-inlet" class="font-bold text-amber">${state.r2Inlet}%</span></div>
                <input id="slider-inlet" type="range" min="0" max="100" step="5" value="${state.r2Inlet}" oninput="BunkerGame.adjustValve('inlet', this.value)" ${state.r2ValveSolved ? 'disabled' : ''}/>
              </div>
              <div class="slider-box">
                <div class="slider-label-row"><label for="slider-bleed">Condensate Bleed</label><span id="val-bleed" class="font-bold text-cyan">${state.r2Bleed}%</span></div>
                <input id="slider-bleed" type="range" min="0" max="100" step="5" value="${state.r2Bleed}" oninput="BunkerGame.adjustValve('bleed', this.value)" ${state.r2ValveSolved ? 'disabled' : ''}/>
              </div>
              <div class="slider-box">
                <div class="slider-label-row"><label for="slider-bypass">Bypass Regulator</label><span id="val-bypass" class="font-bold text-orange">${state.r2Bypass}%</span></div>
                <input id="slider-bypass" type="range" min="0" max="100" step="5" value="${state.r2Bypass}" oninput="BunkerGame.adjustValve('bypass', this.value)" ${state.r2ValveSolved ? 'disabled' : ''}/>
              </div>
            </div>

            <div class="row-between">
              ${!state.r2ValveSolved ? `
                <button id="commit-manifold-btn" type="button" onclick="BunkerGame.checkManifold()" class="btn btn-primary">
                  COMMIT VALVE ALIGNMENT
                </button>
              ` : `<span class="text-xs text-ok font-bold">✓ MANIFOLD EQUALIZED CLEANLY</span>`}

              ${state.r2DialogueDone && (state.r2ValveSolved || state.r2DialogueChoice === 'bully') ? `
                <button id="transit-lock-2-btn" type="button" onclick="BunkerGame.launchTriviaCheckpoint(2)" class="btn btn-success">
                  📻 APPROACH TRANSIT LOCK 02 (TRIVIA GATE #2)
                </button>
              ` : `<span class="text-xs text-dim">Respond to Cletus &amp; stabilize pressure to approach Transit Lock 02.</span>`}
            </div>
          </div>
        </div>
      `;

    } else if (state.rung === 3) {
      const totalAmps = state.r3Chiller + state.r3Scrubber + state.r3MagRail + state.r3Heater;
      const breakerTripped = totalAmps > 100;

      deck.innerHTML = `
        <div class="deck-stack">
          <div class="theme-sub deck-subpanel text-xs">
            <span class="text-amber font-bold">INTERCOM CRACKLE ("CLETUS"):</span>
            <span class="deck-quote">"Hehehe... dark down in the spine, ain't it? Best sing my grandpappy's moonshine tune so the breaker don't bite: <strong class="text-cyan">Forty gallons down the ice-cold creek / Thirty-five sighs so the air don't reek / Fifteen mules hold the iron track tight / Kill the parlor stove dead in the night!</strong>"</span>
          </div>

          <div class="theme-sub deck-subpanel">
            <div class="row-between mb-3">
              <span class="deck-kicker" style="margin:0;">SUB-BUS CONDUIT LOAD ROUTER (100A MAX BREAKER)</span>
              <span id="bus-total-badge" class="status-pill ${breakerTripped ? 'status-pill--danger' : 'status-pill--cyan'}">
                BUS DRAW: ${totalAmps}A / 100A ${breakerTripped ? '(OVERLOAD!)' : ''}
              </span>
            </div>

            <div class="slider-grid-2">
              <div class="slider-box">
                <div class="slider-label-row"><label for="slider-chiller">❄ Chilled-Water Loop</label><span id="bus-chiller-val" class="font-bold text-cyan">${state.r3Chiller}A</span></div>
                <input id="slider-chiller" type="range" min="0" max="60" step="5" value="${state.r3Chiller}" oninput="BunkerGame.updateBus('chiller', this.value)" ${state.r3Solved ? 'disabled' : ''}/>
              </div>
              <div class="slider-box">
                <div class="slider-label-row"><label for="slider-scrubber">🌬 CO2 Air Scrubbers</label><span id="bus-scrubber-val" class="font-bold text-ok">${state.r3Scrubber}A</span></div>
                <input id="slider-scrubber" type="range" min="0" max="60" step="5" value="${state.r3Scrubber}" oninput="BunkerGame.updateBus('scrubber', this.value)" ${state.r3Solved ? 'disabled' : ''}/>
              </div>
              <div class="slider-box">
                <div class="slider-label-row"><label for="slider-magrail">🛤 Mag-Rail Brake Clamps</label><span id="bus-magrail-val" class="font-bold text-amber">${state.r3MagRail}A</span></div>
                <input id="slider-magrail" type="range" min="0" max="60" step="5" value="${state.r3MagRail}" oninput="BunkerGame.updateBus('magrail', this.value)" ${state.r3Solved ? 'disabled' : ''}/>
              </div>
              <div class="slider-box">
                <div class="slider-label-row"><label for="slider-heater">🔥 Auxiliary Parlor Heaters</label><span id="bus-heater-val" class="font-bold text-orange">${state.r3Heater}A</span></div>
                <input id="slider-heater" type="range" min="0" max="60" step="5" value="${state.r3Heater}" oninput="BunkerGame.updateBus('heater', this.value)" ${state.r3Solved ? 'disabled' : ''}/>
              </div>
            </div>

            <div class="row-between">
              ${!state.r3Solved ? `
                <button id="engage-bus-btn" type="button" onclick="BunkerGame.engageSubBus()" class="btn btn-primary">
                  ⚡ ENGAGE CONDUIT BUS
                </button>
                <span id="r3-feedback" class="text-xs text-dim">Match the four circuit loads encoded in the intercom rhyme.</span>
              ` : `
                <span class="text-xs text-ok font-bold">✓ 90A BALANCED LOAD LOCKED — INTERCOM LIVE</span>
                <button id="mid-spine-gate-btn" type="button" onclick="BunkerGame.launchTriviaCheckpoint(3)" class="btn btn-success">
                  📻 ANSWER MID-SPINE INTERCOM (TRIVIA GATE #3)
                </button>
              `}
            </div>
          </div>
        </div>
      `;

    } else if (state.rung === 4) {
      const hatchReady = state.r4Step >= 3 || state.r4VentedSelfish;
      deck.innerHTML = `
        <div class="deck-stack">
          <div class="theme-sub deck-subpanel deck-subpanel--danger text-xs">
            <div class="row-between mb-2">
              <span class="font-bold text-danger">⚠ SUMP OVERPRESSURE ALARM // INTERCOM LIVE</span>
              <span class="status-pill status-pill--danger">SURGE TIMER: <span id="r4-timer-val">${state.r4Timer}s</span></span>
            </div>
            <p class="deck-quote">
              "Belay that—differential spike on Frame Four Sump! Lock the isolation dampeners before scavenging! Uh... *cough*... I mean, watch yer boots, stranger, water's back-floodin'!"
            </p>
            ${state.r4SurgeMsg ? `<p class="text-amber font-bold mt-1">${state.r4SurgeMsg}</p>` : ''}
          </div>

          <div class="split-2">
            <div class="theme-sub deck-subpanel">
              <div class="deck-kicker text-cyan">PROPER DAMAGE-CONTROL SEQUENCE</div>
              <p class="text-xs text-dim mb-3">
                Execute all 3 steps in order to protect the lower maintenance shelter, then spin the <strong class="text-amber">Submarine Dogging Wheel</strong> in the viewport 3 times.
              </p>
              <div class="deck-stack" style="gap: 0.45rem;">
                <button id="r4-step-1" type="button" onclick="BunkerGame.doR4Step(1)" ${state.r4Step !== 0 || hatchReady ? 'disabled' : ''} class="step-btn ${state.r4Step >= 1 ? 'step-btn--done' : ''}">
                  1. ${state.r4Step >= 1 ? '✓' : '○'} Lock Hydraulic Isolation Dampeners
                </button>
                <button id="r4-step-2" type="button" onclick="BunkerGame.doR4Step(2)" ${state.r4Step !== 1 || hatchReady ? 'disabled' : ''} class="step-btn ${state.r4Step >= 2 ? 'step-btn--done' : ''}">
                  2. ${state.r4Step >= 2 ? '✓' : '○'} Engage Frame-4 Sump Scavenge Pump
                </button>
                <button id="r4-step-3" type="button" onclick="BunkerGame.doR4Step(3)" ${state.r4Step !== 2 || hatchReady ? 'disabled' : ''} class="step-btn ${state.r4Step >= 3 ? 'step-btn--done' : ''}">
                  3. ${state.r4Step >= 3 ? '✓' : '○'} Equalize Inner Submarine Collar
                </button>
              </div>
            </div>

            <div class="theme-sub deck-subpanel deck-subpanel--danger" style="display:flex; flex-direction:column; justify-content:space-between;">
              <div>
                <div class="deck-kicker text-danger">EMERGENCY BLOWBACK OVERRIDE</div>
                <p class="text-xs text-dim mb-3">
                  Dumps raw scalding sump back-pressure straight into the Auxiliary Maintenance Shelter Bay for an instant hatch release.
                </p>
                <div class="warning-note">
                  WARNING: Floods emergency refuge berth &amp; vents reserve scrubber medium.
                </div>
              </div>

              ${!hatchReady ? `
                <button id="selfish-vent-btn" type="button" onclick="BunkerGame.ventSelfishShortcut()" class="btn btn-danger btn-full">
                  ⚠ VENT BLOWBACK TO AUX SHELTER BAY
                </button>
              ` : `
                <div id="r4-wheel-prompt" class="wheel-prompt">
                  ▶ CLICK THE SUBMARINE WHEEL ABOVE (${state.r4WheelTurns}/3 TURNS)
                </div>
              `}
            </div>
          </div>
        </div>
      `;

    } else if (state.rung === 5 && state.endingType === 'sanctuary') {
      const displayApt = Math.max(0, Math.min(MAX_APTITUDE, state.aptitude));
      const displayChar = Math.max(0, Math.min(MAX_CHARACTER, state.character));
      const sectorBreakdown = Object.keys(state.sectorStats).map(sid => {
        const sm = TRIVIA_SECTORS.find(s => s.id === sid);
        const st = state.sectorStats[sid];
        return `<span class="status-pill status-pill--warn">${sm ? sm.icon + ' ' + sm.short : sid}: <strong>${st.right}/${st.total}</strong></span>`;
      }).join('');

      deck.innerHTML = `
        <div class="deck-stack">
          <div style="border-bottom: 1px solid rgba(245, 158, 11, 0.3); padding-bottom: 0.85rem;">
            <div class="lcars-header text-amber uppercase font-bold" style="font-size: 0.95rem;">
              WELCOME TO THE SANCTUARY // CHIEF PETTY OFFICER MARCUS VANCE (USN, RET.)
            </div>
            <p class="deck-copy mt-1">
              "Drop your pack by the cedar bench and take a mug—real chicory-arabica roast, no moonshine within a hundred meters. Up top, this old fortress has to look like dead ferro-concrete doom so raiders and tyrants move along. Down here, we keep the lights warm for minds curious enough, steady enough, and decent enough to keep closed-loop civilization breathing."
            </p>
          </div>

          <div class="dossier-card">
            <div class="dossier-bar lcars-header">
              <span>LCARS // GATEKEEPER CLEARANCE DOSSIER — ACCESS GRANTED</span>
              <span>FILE #DV-130M</span>
            </div>
            <div class="metrics-grid">
              <div class="metric-tile metric-tile--amber">
                <div class="text-amber uppercase font-bold">ENGINEERING &amp; TACTICS</div>
                <div class="metric-value">${displayApt} / ${MAX_APTITUDE}</div>
                <div class="text-dim">Bunker systems mastery</div>
              </div>
              <div class="metric-tile metric-tile--cyan">
                <div class="text-cyan uppercase font-bold">KNOWLEDGE &amp; TRIVIA</div>
                <div class="metric-value">${state.triviaCorrect} / ${state.triviaTotal}</div>
                <div class="text-dim">Best Streak: ${state.bestStreak}</div>
              </div>
              <div class="metric-tile metric-tile--rose">
                <div class="text-rose uppercase font-bold">CHARACTER &amp; EMPATHY</div>
                <div class="metric-value">${displayChar} / ${MAX_CHARACTER}</div>
                <div class="text-dim">Composure under test</div>
              </div>
              <div class="metric-tile metric-tile--ok">
                <div class="text-ok uppercase font-bold">NOTEBOOK CLUES</div>
                <div class="metric-value">${state.clues.length} / ${Object.keys(CLUE_DB).length}</div>
                <div class="text-dim">Click lounge hotspots!</div>
              </div>
            </div>

            ${sectorBreakdown ? `
              <div class="dossier-section row-wrap">
                <span class="text-xs uppercase font-bold text-amber">Trivia By Sector:</span>
                ${sectorBreakdown}
              </div>
            ` : ''}

            <div class="dossier-section">
              <div class="deck-kicker">CHIEF VANCE'S PERSONAL NOTES ON YOUR DESCENT:</div>
              <ul class="ledger-list">
                ${state.ledger.map(entry => `<li><span class="text-amber">▸</span><span>${entry}</span></li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="row-between">
            <button id="lounge-trivia-btn" type="button" onclick="BunkerGame.nextEndlessLoungeQuestion()" class="btn btn-pill btn-rose">
              ☕ ENDLESS LOUNGE TRIVIA WITH CHIEF VANCE
            </button>
            <button type="button" onclick="BunkerGame.resetGame()" class="btn btn-pill btn-primary">
              ↺ NEW DESCENT (PICK SECTOR)
            </button>
          </div>
        </div>
      `;

    } else {
      const displayApt = Math.max(0, Math.min(MAX_APTITUDE, state.aptitude));
      const displayChar = Math.max(0, Math.min(MAX_CHARACTER, state.character));
      deck.innerHTML = `
        <div class="deck-stack">
          <div class="theme-sub deck-subpanel deck-subpanel--danger">
            <div class="deck-kicker text-danger">INTERCOM // CHIEF PETTY OFFICER MARCUS VANCE (USN, RET.)</div>
            <p class="deck-copy">
              "Notice how my drawl's gone? The submarine hatch you just spun routed you sideways into a surface-return holding casemate. We run a closed-loop habitat 130 meters down with finite scrubbers and fragile hydroponics. Between my trivia checks and how you treated an old hermit and our emergency shelter bay, you fell short of Sanctuary clearance."
            </p>
          </div>

          <div class="theme-sub deck-subpanel text-xs">
            <div class="deck-kicker">EVALUATION RECORD (CLEARANCE REJECTED):</div>
            <div class="row-wrap mb-2" style="gap: 1rem;">
              <span>Engineering Aptitude: <strong class="text-strong">${displayApt}/${MAX_APTITUDE}</strong></span>
              <span>Trivia Checkpoints: <strong class="text-cyan">${state.triviaCorrect}/${state.triviaTotal}</strong></span>
              <span>Character &amp; Empathy: <strong class="text-danger">${displayChar}/${MAX_CHARACTER}</strong></span>
            </div>
            <ul class="ledger-list">
              ${state.ledger.map(entry => `<li><span class="text-dim">•</span><span>${entry}</span></li>`).join('')}
            </ul>
          </div>

          <div class="row-wrap">
            <button type="button" onclick="BunkerGame.retryFromRung4()" class="btn btn-slate">
              ↺ RETRY FINAL CHECKPOINT &amp; LOCK (RUNG 4)
            </button>
            <button type="button" onclick="BunkerGame.resetGame()" class="btn btn-primary">
              ↺ FULL RESTART FROM RUNG 1
            </button>
          </div>
        </div>
      `;
    }
  }

  // =========================================================================
  // MECHANIC HANDLERS FOR RUNGS 1 - 4
  // =========================================================================
  function updateRung1Telemetry() {
    const bar = document.getElementById('r1-sweep-bar');
    if (bar) bar.style.left = state.r1SweepPos + '%';
    Scenes.updateRung1Sweep(state.r1SweepPos);
  }

  function advanceTrench() {
    if (state.rung !== 1 || !state.missionStarted || state.checkpointActive || state.r1Sector >= 3) return;
    const winMin = state.r1StrobeSynced ? 26 : 38;
    const winMax = state.r1StrobeSynced ? 74 : 62;
    const pos = state.r1SweepPos;

    if (pos >= winMin && pos <= winMax) {
      state.r1Sector++;
      AudioEngine.playUiClick(740, 0.08, 'sine');
      if (state.r1Sector === 3) {
        state.aptitude += 1;
        state.r1AlertMsg = 'Casemate airlock reached undetected! Outer armored portal unlocked.';
        state.ledger.push('Crossed the blast trench cleanly through the 155mm cupola blind-spots without triggering perimeter fire.');
      } else {
        state.r1AlertMsg = `Clean dash! Cover secured (${state.r1Sector}/3). Hold for next blind-spot window.`;
      }
      Scenes.updateRung1SceneInPlace(state);
    } else {
      AudioEngine.playUiClick(170, 0.2, 'sawtooth');
      state.r1AlertMsg = '⚠ RADAR GRAZE! Kinetic warning shots kick up frozen gravel—wait until the red sweep bar enters the green blind-spot!';
    }
    renderDeck();
    saveProgress();
  }

  function chooseR2Dialogue(choice) {
    state.r2DialogueDone = true;
    state.r2DialogueChoice = choice;

    if (choice === 'navy') {
      state.character += 2;
      state.aptitude += 1;
      state.r2DialogueReply = "Cletus freezes for half a heartbeat, one eyebrow lifting before the grin returns: \"Heh... sharp eyes in a dark tunnel, traveler. Let's see if them hands know their way 'round a steam bypass.\"";
      state.ledger.push('Addressed me respectfully and caught my Navy tells without blowing my cover.');
      AudioEngine.playUiClick(660, 0.09);
    } else if (choice === 'respect') {
      state.character += 2;
      state.r2DialogueReply = "Cletus lowers his wrench an inch, nodding slowly: \"Condensate lock, huh? Mighty polite of ya not to yell at an old hermit. Go on then—show me how ya bleed her steady.\"";
      state.ledger.push('Treated an apparent down-on-his-luck hermit with calm patience and offered help.');
      AudioEngine.playUiClick(600, 0.09);
    } else if (choice === 'bribe') {
      state.r2DialogueReply = "Cletus waves off the tins: \"Keep yer tin cans, stranger. Can't eat 'em if this pipe pops. Fix the gauges first if yer so eager to head down.\"";
      state.ledger.push('Tried to buy passage past the gatekeeper with rations, though kept things civil.');
      AudioEngine.playUiClick(400, 0.08);
    } else if (choice === 'bully') {
      state.character -= 3;
      state.r2DialogueReply = "Cletus steps back into the shadow, eyes turning ice-cold as he taps four sharp Morse pulses on the pipe: \"Big tough raider, huh? Fine. Door's unlocked—go right on down. We got a special room waitin' fer folks like you.\"";
      state.ledger.push('Threatened and bullied an unarmed gatekeeper the moment you thought he couldn\'t fight back.');
      AudioEngine.playUiClick(160, 0.22, 'sawtooth');
    }
    renderDeck();
    saveProgress();
  }

  function adjustValve(which, val) {
    const v = parseInt(val, 10);
    if (which === 'inlet') {
      state.r2Inlet = v;
      const el = document.getElementById('val-inlet');
      if (el) el.textContent = v + '%';
    }
    if (which === 'bleed') {
      state.r2Bleed = v;
      const el = document.getElementById('val-bleed');
      if (el) el.textContent = v + '%';
    }
    if (which === 'bypass') {
      state.r2Bypass = v;
      const el = document.getElementById('val-bypass');
      if (el) el.textContent = v + '%';
    }

    // Live PSI feedback as player tunes the three valves
    const livePsi = computeManifoldPsi();
    const psiEl = document.getElementById('r2-psi-readout');
    if (psiEl && !state.r2ValveSolved) {
      psiEl.className = livePsi <= 135 ? 'status-pill status-pill--warn' : 'status-pill status-pill--danger';
      psiEl.textContent = `${livePsi} PSI // ${livePsi <= 135 ? 'NEAR EQUILIBRIUM' : 'DANGER'}`;
    }
    AudioEngine.playUiClick(360 + v * 2, 0.03);
    saveProgress();
  }

  function checkManifold() {
    const okInlet = Math.abs(state.r2Inlet - 60) <= 5;
    const okBleed = Math.abs(state.r2Bleed - 80) <= 5;
    const okBypass = Math.abs(state.r2Bypass - 70) <= 5;

    if (okInlet && okBleed && okBypass) {
      state.r2ValveSolved = true;
      state.aptitude += 1;
      state.ledger.push('Balanced the high-pressure steam manifold and bled condensate without popping a relief seal.');
      AudioEngine.playUiClick(820, 0.14);
      AudioEngine.updateAmbientSoundscape(state);
      Scenes.renderViewportSVG(document.getElementById('svg-stage'), state);
      renderDeck();
      saveProgress();
    } else {
      AudioEngine.playUiClick(190, 0.16, 'sawtooth');
      const psi = document.getElementById('r2-psi-readout');
      if (psi) {
        psi.className = 'status-pill status-pill--danger';
        psi.textContent = 'PRESSURE IMBALANCE // TARGET 60 / 80 / 70%';
      }
    }
  }

  // Smooth non-destructive Rung 3 slider updates (preserves focus & drag!)
  function updateBus(line, val) {
    const v = parseInt(val, 10);
    if (line === 'chiller') {
      state.r3Chiller = v;
      const el = document.getElementById('bus-chiller-val');
      if (el) el.textContent = v + 'A';
    }
    if (line === 'scrubber') {
      state.r3Scrubber = v;
      const el = document.getElementById('bus-scrubber-val');
      if (el) el.textContent = v + 'A';
    }
    if (line === 'magrail') {
      state.r3MagRail = v;
      const el = document.getElementById('bus-magrail-val');
      if (el) el.textContent = v + 'A';
    }
    if (line === 'heater') {
      state.r3Heater = v;
      const el = document.getElementById('bus-heater-val');
      if (el) el.textContent = v + 'A';
    }

    const totalAmps = state.r3Chiller + state.r3Scrubber + state.r3MagRail + state.r3Heater;
    const tripped = totalAmps > 100;
    const badge = document.getElementById('bus-total-badge');
    if (badge) {
      badge.className = `status-pill ${tripped ? 'status-pill--danger' : 'status-pill--cyan'}`;
      badge.textContent = `BUS DRAW: ${totalAmps}A / 100A ${tripped ? '(OVERLOAD!)' : ''}`;
    }

    Scenes.updateRung3ConduitInPlace(state);
    AudioEngine.playUiClick(320 + v * 4, 0.03);
    saveProgress();
  }

  function engageSubBus() {
    if (
      state.r3Chiller === 40 &&
      state.r3Scrubber === 35 &&
      state.r3MagRail === 15 &&
      state.r3Heater === 0
    ) {
      state.r3Solved = true;
      state.aptitude += 1;
      state.ledger.push('Routed a clean 90-amp closed-loop load across Chilled-Water (40A), Scrubbers (35A), and Mag-Rails (15A).');
      AudioEngine.playUiClick(880, 0.14);
      Scenes.updateRung3ConduitInPlace(state);
      renderDeck();
      saveProgress();
    } else {
      AudioEngine.playUiClick(180, 0.18, 'sawtooth');
      const fb = document.getElementById('r3-feedback');
      if (fb) {
        fb.innerHTML = '<span class="text-amber">Load mismatch! Hint—inspect the rusted wall intercom for the 40A / 35A / 15A / 0A cipher.</span>';
      }
    }
  }

  function doR4Step(stepNum) {
    if (state.r4Step === stepNum - 1) {
      state.r4Step = stepNum;
      state.r4SurgeMsg = '';
      AudioEngine.playUiClick(520 + stepNum * 110, 0.09);
      if (state.r4Step === 3) {
        state.r4AlarmActive = false;
        state.aptitude += 1;
        state.character += 1;
        state.ledger.push('Refused to dump scalding blowback into the auxiliary shelter bay—executed the full 3-step sump equalization under alarm.');
        AudioEngine.updateAmbientSoundscape(state);
      }
      Scenes.renderViewportSVG(document.getElementById('svg-stage'), state);
      renderDeck();
      saveProgress();
    }
  }

  function ventSelfishShortcut() {
    state.r4VentedSelfish = true;
    state.r4AlarmActive = false;
    state.r4SurgeMsg = '';
    state.character -= 4;
    state.ledger.push('Pulled the selfish blowback override at -90m, flooding an auxiliary shelter berth just to open your hatch faster.');
    AudioEngine.playUiClick(150, 0.25, 'sawtooth');
    AudioEngine.updateAmbientSoundscape(state);
    Scenes.renderViewportSVG(document.getElementById('svg-stage'), state);
    renderDeck();
    saveProgress();
  }

  function turnDoggingWheel() {
    const hatchReady = state.r4Step >= 3 || state.r4VentedSelfish;
    if (!hatchReady || state.checkpointActive || r4WheelLaunching || state.r4WheelTurns >= 3) {
      if (!hatchReady) AudioEngine.playUiClick(160, 0.12, 'sawtooth');
      return;
    }

    state.r4WheelTurns++;
    AudioEngine.playUiClick(440 + state.r4WheelTurns * 90, 0.1, 'triangle');
    Scenes.updateRung4WheelInPlace(state);

    const prompt = document.getElementById('r4-wheel-prompt');
    if (prompt) {
      prompt.textContent = state.r4WheelTurns >= 3
        ? '✓ HATCH UNDOGGED — OPENING COMMS...'
        : `▶ CLICK THE SUBMARINE WHEEL ABOVE (${state.r4WheelTurns}/3 TURNS)`;
    }
    saveProgress();

    if (state.r4WheelTurns >= 3) {
      r4WheelLaunching = true;
      setTimeout(() => {
        launchTriviaCheckpoint(4);
      }, 420);
    }
  }

  function retryFromRung4() {
    r4WheelLaunching = false;
    state.r4AlarmActive = true;
    state.r4Timer = 45;
    state.r4Step = 0;
    state.r4VentedSelfish = false;
    state.r4WheelTurns = 0;
    state.r4SurgeMsg = '';
    state.checkpointActive = false;
    if (state.character < 2) state.character = 2;
    if (state.aptitude < 2) state.aptitude = 2;
    if (state.triviaCorrect < 2) state.triviaCorrect = 2;
    state.ledger = state.ledger.filter(l => !l.includes('selfish') && !l.includes('Threatened'));
    goToRung(4);
  }

  function resetGame() {
    r4WheelLaunching = false;
    clearSavedProgress();
    state = createDefaultState(false);
    goToRung(1);
  }

  // =========================================================================
  // KEYBOARD SHORTCUTS
  // =========================================================================
  function handleKeydown(e) {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    const isInteractiveFocus = tag === 'input' || tag === 'textarea' || tag === 'select';
    if (isInteractiveFocus) return;

    if (e.key === 'Escape') {
      closeInspect();
      return;
    }

    if (e.key === 'm' || e.key === 'M') {
      toggleAudio();
      return;
    }

    // Trivia checkpoint keyboard answers (A-D / 1-4) and Enter to advance
    if (state.checkpointActive && state.currentQ) {
      const key = e.key.toLowerCase();
      const map = { '1': 0, 'a': 0, '2': 1, 'b': 1, '3': 2, 'c': 2, '4': 3, 'd': 3 };
      if (!state.currentQ.answered && key in map) {
        e.preventDefault();
        submitTriviaAnswer(map[key]);
        return;
      }
      if (state.currentQ.answered && e.key === 'Enter' && tag !== 'button') {
        e.preventDefault();
        if (state.checkpointNum === 99) nextEndlessLoungeQuestion();
        else completeCheckpointAndDescend();
        return;
      }
    }

    // Rung 1 Spacebar sprint
    if (
      state.rung === 1 &&
      state.missionStarted &&
      !state.checkpointActive &&
      state.r1Sector < 3 &&
      e.code === 'Space' &&
      tag !== 'button'
    ) {
      e.preventDefault();
      advanceTrench();
    }
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  function init() {
    const saved = loadProgress();
    if (saved) {
      state = saved;
      applySceneChrome();
      updateTriviaHud();
      renderCrossSection();
      Scenes.renderViewportSVG(document.getElementById('svg-stage'), state);
      renderDeck();
      renderNotebook();
    } else {
      state = createDefaultState(false);
      goToRung(1, true);
    }

    startLoops();
    document.addEventListener('keydown', handleKeydown);
  }

  root.BunkerGame = {
    toggleAudio,
    resetGame,
    inspectClue,
    closeInspect,
    selectMissionSector,
    beginMissionDescent,
    advanceTrench,
    launchTriviaCheckpoint,
    switchCheckpointSector,
    submitTriviaAnswer,
    completeCheckpointAndDescend,
    nextEndlessLoungeQuestion,
    exitEndlessLoungeMode,
    chooseR2Dialogue,
    adjustValve,
    checkManifold,
    updateBus,
    engageSubBus,
    doR4Step,
    ventSelfishShortcut,
    turnDoggingWheel,
    retryFromRung4,
    _getState: () => state
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
