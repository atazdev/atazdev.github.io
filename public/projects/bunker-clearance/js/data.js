(function (root) {
  'use strict';

  // =========================================================================
  // TRIVIA SECTORS & DEEP ESCALATING QUESTION BANK (7 QUESTIONS PER SECTOR)
  // =========================================================================
  const TRIVIA_SECTORS = [
    { id: 'all',      name: 'All Sectors (Randomized Mix)', icon: '🎲', short: 'RANDOM MIX',  desc: 'Cletus pulls unpredictable manuals & radio logs across every discipline.' },
    { id: 'trek',     name: 'Star Trek',                    icon: '🖖', short: 'STAR TREK',   desc: 'Warp theory, Starfleet protocols, Enterprise-D history & Alpha Quadrant lore.' },
    { id: 'milhist',  name: 'Military History',             icon: '🏰', short: 'MIL. HISTORY', desc: 'Fort Douaumont, Verdun, WWII armor/logistics, and siege tactics.' },
    { id: 'weather',  name: 'Weather & Meteorology',        icon: '🌩', short: 'METEOROLOGY', desc: 'Atmospheric pressure gradients, baroclinic storms, clouds & severe fronts.' },
    { id: 'subnaval', name: 'Submarines & Naval Eng.',      icon: '⚓', short: 'NAVAL ENG.',  desc: 'Closed-loop nuclear boats, ballast physics, thermoclines & damage control.' },
    { id: 'scifilit', name: 'Science Fiction Literature',   icon: '📚', short: 'SCI-FI LIT',  desc: 'Classic & hard SF from Wells, Sturgeon, Asimov & Le Guin to Liu Cixin.' },
    { id: 'cinema',   name: 'Cinema & Film Theory',         icon: '🎬', short: 'FILM THEORY', desc: 'Eisenstein montage, Bazin realism, Twilight Zone & sci-fi landmarks.' }
  ];

  const TRIVIA_BANK = {
    trek: [
      {
        tier: 1,
        q: "In Star Trek: The Next Generation, what graphical computer interface standard illuminates the bridge and lounge panels aboard the USS Enterprise-D?",
        opts: ["LCARS (Library Computer Access/Retrieval System)", "ODN (Optical Data Net)", "DUOTRONIC MK-IV", "EPS (Electro-Plasma System)"],
        ans: 0,
        explain: "Designed by Michael Okuda, LCARS defines the warm amber, mauve, and rounded-elbow aesthetic of 24th-century Starfleet interiors."
      },
      {
        tier: 1,
        q: "Which substance moderates the matter/antimatter annihilation reaction inside a Starfleet warp core?",
        opts: ["Trilithium resin", "Dilithium crystals", "Latinium ingots", "Kelbonite ore"],
        ans: 1,
        explain: "Dilithium is unique in remaining non-reactive to antimatter when subjected to high-frequency electromagnetic fields, regulating the plasma stream."
      },
      {
        tier: 2,
        q: "What is Captain Jean-Luc Picard's signature hot beverage order from the Enterprise-D food replicators?",
        opts: ["Raktajino, double strong", "Coffee, Jamaican blend, iced", "Tea, Earl Grey, hot", "Chamomile, steamed, splash of honey"],
        ans: 2,
        explain: "'Tea. Earl Grey. Hot.' became Picard's enduring ritual of civilized calm amid deep-space crises."
      },
      {
        tier: 2,
        q: "In the landmark TNG episode 'Darmok', how do the Children of Tama communicate concepts?",
        opts: ["Telepathic harmonic chords", "Allegory and shared mythological metaphor", "Binary subspace pulses", "Chromatophore skin flashes"],
        ans: 1,
        explain: "Phrases like 'Darmok and Jalad at Tanagra' convey meaning solely through historical/mythic narrative context."
      },
      {
        tier: 3,
        q: "Which retired Starfleet engineer remarked 'ye cannae change the laws of physics' before spending 75 years suspended in a transporter buffer aboard the USS Jenolan?",
        opts: ["Miles O'Brien", "Montgomery 'Scotty' Scott", "Geordi La Forge", "Reginald Barclay"],
        ans: 1,
        explain: "In TNG's 'Relics', Captain Montgomery Scott rigged a diagnostic loop in the Jenolan's pattern buffer on the surface of a Dyson Sphere."
      },
      {
        tier: 3,
        q: "What is the official hull registry number of the Galaxy-class flagship USS Enterprise commanded by Jean-Luc Picard?",
        opts: ["NCC-1701-A", "NCC-1701-C", "NCC-1701-D", "NX-74205"],
        ans: 2,
        explain: "USS Enterprise (NCC-1701-D) served as the fifth Federation starship to bear the name, featuring Ten Forward and family quarters."
      },
      {
        tier: 4,
        q: "In TNG's 'The Measure of a Man', who quietly warns Picard in Ten Forward that denying Data self-determination risks creating a race of disposable slaves?",
        opts: ["Captain Phillipa Louvois", "Guinan (speaking with Picard in Ten Forward)", "Admiral Nakamura", "Commander Bruce Maddox"],
        ans: 1,
        explain: "It was Guinan's quiet conversation in Ten Forward that crystallized Picard's winning courtroom argument on sentient rights."
      }
    ],
    milhist: [
      {
        tier: 1,
        q: "During the 1916 Battle of Verdun, why did Fort Douaumont—then considered the strongest polygonal fortress in Europe—fall on February 25 with barely a shot fired?",
        opts: ["An underground tunnel collapsed its wall", "French high command had stripped its garrison down to ~57 elderly gunners", "Heavy fog blinded every observation slit for a week", "Its gun turrets ran out of hydraulic oil"],
        ans: 1,
        explain: "Believing fixed forts obsolete after 1914, the French left Douaumont manned by a skeleton maintenance crew, allowing a small German pioneer raiding party to slip inside."
      },
      {
        tier: 1,
        q: "What engineered feature allowed Fort Douaumont's heavy 155mm Galopin steel gun turret to survive direct artillery impacts?",
        opts: ["Reactive explosive armor tiles", "Counterweighted eclipsing mechanism that retracted flush into concrete", "Water-cooled electromagnetic shielding", "Spinning deflection rings"],
        ans: 1,
        explain: "The Galopin turret rose via counterweights just long enough to fire, then dropped flush onto armored seating rings to shrug off heavy shells."
      },
      {
        tier: 2,
        q: "In medieval siege warfare, why did castle architects transition from square keep corners to rounded or polygonal bastions?",
        opts: ["To save mortar during winter", "Eliminating dead-zones and deflecting kinetic battering/mining blows", "Better interior acoustics for guards", "Easier roof drainage"],
        ans: 1,
        explain: "Square corners gave sappers blind cover and sheared easily under trebuchet impact; angled polygonal geometry eliminated blind spots and deflected blows."
      },
      {
        tier: 2,
        q: "Which 17th-century French military engineer perfected the low-profile 'star fort' (trace italienne) with interlocking fields of fire and sunken ditches?",
        opts: ["Sébastien Le Prestre de Vauban", "Henri Philippe Pétain", "Séré de Rivières", "Heinz Guderian"],
        ans: 0,
        explain: "Marshal Vauban revolutionized both star-fortress defense and systematic parallel-trench siegecraft."
      },
      {
        tier: 3,
        q: "What catastrophic accident inside Fort Douaumont on May 8, 1916 killed over 650 German soldiers sheltering inside its lower casemates?",
        opts: ["Groundwater flooding from the Meuse", "Cooking fires / grenade mishap igniting flamethrower fuel and French 155mm shell depots", "Ventilation fan failure", "A direct hit from a railway gun penetrating 40 meters"],
        ans: 1,
        explain: "Soot-blackened survivors were mistaken for colonial troops as stacked munitions and flamethrower oil detonated along the lower corridors."
      },
      {
        tier: 3,
        q: "During WWII's Battle of the Atlantic, what high-frequency Allied shipborne radio-locating technology shattered German U-boat wolfpack surface attacks at night?",
        opts: ["HF/DF ('Huff-Duff') & centimetric cavity-magnetron radar", "Passive towed sonar arrays", "Magnetic anomaly satellites", "Acoustic torpedo decoys"],
        ans: 0,
        explain: "Compact centimetric radar and instant high-frequency direction-finding caught U-boats transmitting or recharging on the surface."
      },
      {
        tier: 4,
        q: "Who designed France's late-19th-century ring of sunken polygonal forts around Verdun—including Douaumont—later upgraded with sand cushions and reinforced concrete?",
        opts: ["André Maginot", "Raymond Adolphe Séré de Rivières", "Ferdinand Foch", "Joseph Joffre"],
        ans: 1,
        explain: "General Séré de Rivières masterminded France's post-1871 fortress barrier system, later hardened with 'béton armé' concrete layers."
      }
    ],
    weather: [
      {
        tier: 1,
        q: "On a surface synoptic weather chart, what does it signify when isobars (lines of equal barometric pressure) are packed tightly together?",
        opts: ["Calm, stagnant fog", "A steep pressure gradient producing fierce high winds", "Zero relative humidity", "A temperature inversion"],
        ans: 1,
        explain: "Tightly spaced isobars reflect a strong pressure-gradient force accelerating air rapidly from high toward low pressure."
      },
      {
        tier: 1,
        q: "Which towering cloud genus drives severe thunderstorms, hail, microbursts, and anvil tops punching into the tropopause?",
        opts: ["Cirrostratus", "Cumulonimbus", "Altocumulus lenticularis", "Nimbostratus"],
        ans: 1,
        explain: "Cumulonimbus clouds are vertical convective powerhouses fueled by latent heat release."
      },
      {
        tier: 2,
        q: "Meteorologists define 'bombogenesis' (a bomb cyclone) at mid-latitudes as an extratropical low whose central pressure drops at least how fast?",
        opts: ["5 millibars in 48 hours", "24 millibars in 24 hours (adjusted for latitude)", "100 millibars in 6 hours", "12 millibars over a week"],
        ans: 1,
        explain: "Coined by Sanders and Gyakum (1980), explosive cyclogenesis requires roughly 24 mb/hPa drop in 24 hours at 60° latitude."
      },
      {
        tier: 2,
        q: "Why does wind chill make -20°C air freeze exposed human skin faster without actually lowering the thermometer temperature of a steel turret?",
        opts: ["Wind compresses nitrogen molecules", "Moving air strips away the thin insulating boundary layer of warm air next to skin", "Ice crystals generate endothermic static", "Barometric pressure drops inside gusts"],
        ans: 1,
        explain: "Inanimate steel never cools below ambient air temperature, but wind accelerates convective heat loss from warm bodies."
      },
      {
        tier: 3,
        q: "What atmospheric condition traps smoke, fallout, or freezing smog near the ground instead of allowing normal vertical convection?",
        opts: ["A thermal inversion (warmer air aloft capping colder surface air)", "Super-adiabatic lapse rate", "Coriolis reversal", "Hadley cell divergence"],
        ans: 0,
        explain: "When temperature increases with altitude, dense cold surface air cannot rise through the warm lid above it."
      },
      {
        tier: 3,
        q: "What fierce, cold downslope gravity wind accelerates off elevated ice sheets or mountain plateaus into lower valleys?",
        opts: ["Chinook / Foehn wind", "Katabatic wind", "Geostrophic breeze", "Haboob"],
        ans: 1,
        explain: "Radiatively cooled, high-density air pools on high plateaus and plunges downhill under gravity as a katabatic blast."
      },
      {
        tier: 4,
        q: "What physical effect deflects moving air masses to the right in the Northern Hemisphere and creates cyclonic rotation around low-pressure cores?",
        opts: ["Venturi effect", "Coriolis effect", "Albedo feedback", "Rayleigh scattering"],
        ans: 1,
        explain: "Earth's rotation induces the apparent Coriolis deflection, balancing the pressure gradient in geostrophic flow."
      }
    ],
    subnaval: [
      {
        tier: 1,
        q: "How does a submarine dive from neutral surface trim to submerged depth?",
        opts: ["Reversing its main propeller pitch downward", "Venting air from Main Ballast Tanks so seawater floods in to erase positive buoyancy", "Pumping liquid mercury to the bow", "Magnetizing the keel"],
        ans: 1,
        explain: "Opening main ballast tank vent valves releases trapped air upward, letting water flood the bottom flood ports until neutral buoyancy is reached."
      },
      {
        tier: 1,
        q: "How does a nuclear-powered submarine continuously generate breathable oxygen for months without surfacing?",
        opts: ["Boiling seawater steam", "High-pressure electrolysis splitting purified seawater (H2O) into O2 and vented H2", "Liquid air Dewar flasks only", "Crushing limestone rock"],
        ans: 1,
        explain: "Abundant reactor electricity powers electrolytic oxygen generators, splitting distilled water while overboard-discharging hydrogen safely."
      },
      {
        tier: 2,
        q: "In submarine stealth tactics, why do captains hunt for a sharp ocean 'thermocline' layer?",
        opts: ["Warm water boosts reactor output", "Abrupt temperature/density shifts refract active & passive sonar beams, creating an acoustic shadow zone", "Salt levels dissolve torpedo guidance wires", "Bioluminescence disappears there"],
        ans: 1,
        explain: "Sound speed changes sharply across temperature gradients, bending surface sonar rays away from a boat lurking just beneath the layer."
      },
      {
        tier: 2,
        q: "What silent propulsive hazard occurs if a submarine spins its screw too fast at shallow depth, creating collapsing vapor bubbles that broadcast noise for miles?",
        opts: ["Cavitation", "Water-hammering", "Galvanic corrosion", "Hydro-lock"],
        ans: 0,
        explain: "Low local pressure on blade tips boils seawater into vapor cavities whose violent collapse sounds like crackling gravel on hydrophones."
      },
      {
        tier: 3,
        q: "In closed-loop submarine atmosphere control, what chemical process removes exhaled carbon dioxide (CO2) so the crew doesn't suffocate even when oxygen is plentiful?",
        opts: ["Regenerative amine scrubbers (MEA) and lithium hydroxide canisters", "UV ozone lamps", "Centrifugal nitrogen separators", "Activated charcoal alone"],
        ans: 0,
        explain: "Amine scrubbers absorb CO2 when cool and release it for overboard pumping when heated, backed up by emergency LiOH curtains."
      },
      {
        tier: 3,
        q: "Following the 1963 loss of USS Thresher, what strict U.S. Navy quality-assurance and engineering certification program was created by Admiral Hyman G. Rickover's team?",
        opts: ["AEGIS", "SUBSAFE", "SOSUS", "DEEP FREEZE"],
        ans: 1,
        explain: "SUBSAFE enforces uncompromising material traceability and hydrostatic boundary integrity so hulls and sea-connected piping never fail at test depth."
      },
      {
        tier: 4,
        q: "Why are submarine pressure hulls and deep bunker hatches built with circular cross-sections and outward-seating hatch lips?",
        opts: ["Easier to paint in drydock", "External hydrostatic/blast pressure distributes evenly in compression and seats the hatch tighter against its coaming", "Reduces magnetic signature", "Prevents condensation drips"],
        ans: 1,
        explain: "External pressure turns the hull ring into uniform compressive hoop stress and forces outward-opening plugs tighter into their machined seats."
      }
    ],
    scifilit: [
      {
        tier: 1,
        q: "What famous defense of genre fiction—'Ninety percent of science fiction is crud, capability-wise, because ninety percent of EVERYTHING is crud'—is known as what?",
        opts: ["Clarke's Third Law", "Sturgeon's Revelation (Sturgeon's Law)", "Asimov's Zeroth Law", "Campbell's Maxim"],
        ans: 1,
        explain: "Author Theodore Sturgeon coined the adage in the 1950s to point out that SF's best 10% rivals the finest literature anywhere."
      },
      {
        tier: 1,
        q: "In H.G. Wells's 1898 classic 'The War of the Worlds', what ultimately destroys the unstoppable Martian tripod invaders?",
        opts: ["Royal Navy ironclads", "Earth's humble microbial bacteria, against which Martians had zero immunity", "Artillery gas shells", "Solar flares"],
        ans: 1,
        explain: "After humanity's heaviest guns failed, putrefactive terrestrial microbes felled the invaders—earned over millions of years of evolutionary coexistence."
      },
      {
        tier: 2,
        q: "In Isaac Asimov's 'Foundation' trilogy, what mathematical science did Hari Seldon invent to forecast the statistical trajectory of multi-billion-person civilizations?",
        opts: ["Psychohistory", "Noetics", "Xenolinguistics", "Positronics"],
        ans: 0,
        explain: "Modeled on the kinetic theory of gases, psychohistory predicts mass societal currents while remaining blind to individual outliers like the Mule."
      },
      {
        tier: 2,
        q: "In Liu Cixin's 'The Dark Forest' (Remembrance of Earth's Past), why does cosmic sociology compare the universe to a silent forest full of armed hunters?",
        opts: ["Stars absorb radio waves", "Chains of suspicion and technological explosion make broadcasting your world's coordinates an existential death sentence", "Faster-than-light travel drains dark energy", "Galactic empires outlaw radio"],
        ans: 1,
        explain: "Because intent cannot be verified across light-years and tech leaps rapidly, civilizations hide quietly—exactly like a buried fortress."
      },
      {
        tier: 3,
        q: "Which Ursula K. Le Guin novel introduced the 'ansible' alongside envoy Genly Ai's mission to the ambisexual winter world of Gethen?",
        opts: ["The Lathe of Heaven", "The Left Hand of Darkness", "A Wizard of Earthsea", "The Word for World Is Forest"],
        ans: 1,
        explain: "'The Left Hand of Darkness' (1969) won both the Hugo and Nebula awards for its anthropological depth on frozen Gethen."
      },
      {
        tier: 3,
        q: "Which post-apocalyptic Walter M. Miller Jr. novel follows a monastic order in the American Southwest preserving engineering blueprints like sacred illuminated manuscripts after nuclear war?",
        opts: ["A Canticle for Leibowitz", "Earth Abides", "Alas, Babylon", "Riddley Walker"],
        ans: 0,
        explain: "'A Canticle for Leibowitz' (1959) remains the gold standard for safeguarding fragile technical knowledge across dark ages."
      },
      {
        tier: 4,
        q: "In Theodore Sturgeon's acclaimed novel 'More Than Human', what term describes six outcast individuals who fuse their distinct psychic talents into a single compassionate organism?",
        opts: ["Homo Gestalt", "The Overmind", "Bene Gesserit", "TechnoCore"],
        ans: 0,
        explain: "Sturgeon's 'Homo Gestalt' only reaches maturity once it integrates an ethical conscience ('ethos') alongside raw intellect."
      }
    ],
    cinema: [
      {
        tier: 1,
        q: "In Soviet filmmaker Sergei Eisenstein's montage theory, cutting two contrasting shots together (Shot A + Shot B) creates what?",
        opts: ["Invisible continuity", "A third synthesized intellectual or emotional concept (Collision Montage)", "Slow-motion realism", "Diegetic sound sync"],
        ans: 1,
        explain: "Eisenstein argued that meaning erupts from the collision between two juxtaposed images rather than passive linear linking."
      },
      {
        tier: 1,
        q: "French film theorist André Bazin famously championed which visual techniques over manipulative rapid montage so viewers could explore ambiguity inside the frame?",
        opts: ["Jump cuts and Dutch angles", "Deep-focus cinematography and long takes", "Split-screen kaleidoscopes", "Subliminal single-frame flashes"],
        ans: 1,
        explain: "In 'What Is Cinema?', Bazin praised Orson Welles and Jean Renoir for keeping foreground and background simultaneously sharp in continuous time."
      },
      {
        tier: 2,
        q: "In Rod Serling's classic 1961 'Twilight Zone' episode 'The Shelter', what shatters the polite suburban neighborhood before a single missile ever lands?",
        opts: ["Radiation sickness", "Panic, tribal selfishness, and neighbors battering down Dr. Stockton's single-family fallout shelter door", "Power grid EMP", "Alien doppelgängers"],
        ans: 1,
        explain: "When the false-alarm CONELRAD broadcast lifts, their physical houses stand unharmed—but their civilized trust is in ruins."
      },
      {
        tier: 2,
        q: "In Stanley Kubrick's '2001: A Space Odyssey', what groundbreaking match-cut spans millions of years of human tool-making in a single instant?",
        opts: ["A campfire ember to Jupiter's storm", "A prehistoric hominid's thrown bone club cutting to an orbiting nuclear weapons satellite", "An hourglass to a rotating centrifuge", "A cave painting to HAL's red lens"],
        ans: 1,
        explain: "That single elliptical cut connects humanity's first weaponized bone directly to orbital technology."
      },
      {
        tier: 3,
        q: "In Andrei Tarkovsky's 1979 sci-fi masterpiece 'Stalker', how does the cinematography visually signal the transition from the grim industrial outside world into the mysterious 'Zone'?",
        opts: ["Switching from 4:3 to 3D", "Shifting from stark high-contrast monochrome/sepia into lush, living color", "Reversing the film negative", "Removing all camera movement"],
        ans: 1,
        explain: "Much like stepping from our cold brutalist bunker shell into the warm Sanctuary core, color breathes psychological relief into the frame."
      },
      {
        tier: 3,
        q: "What experimental cinema study proved that an identical neutral close-up of an actor's face appears 'hungry', 'grieving', or 'affectionate' depending purely on the shot edited beside it?",
        opts: ["The Kuleshov Effect", "The Vertigo Dolly Zoom", "Schüfftan Process", "180-Degree Rule"],
        ans: 0,
        explain: "Lev Kuleshov paired actor Ivan Mozzhukhin's expressionless face with soup, a child's coffin, and a reclining woman."
      },
      {
        tier: 4,
        q: "Which 1962 Chris Marker sci-fi masterwork—about an underground survivor in post-World War III Paris haunted by a childhood memory—is constructed almost entirely of black-and-white still photographs?",
        opts: ["Alphaville", "La Jetée", "Solaris", "World on a Wire"],
        ans: 1,
        explain: "Set beneath devastated Paris galleries and later inspiring '12 Monkeys', 'La Jetée' achieves unforgettable tension with still frames and a single blink."
      }
    ]
  };

  // Cletus's Checkpoint Personas & Escalating Slip-of-the-Drawl Lines
  const CHECKPOINT_FRAMES = {
    1: {
      title: "CHECKPOINT 01 // OUTER VESTIBULE ARMORED SLIT (0m → -20m)",
      speaker: "UNKNOWN SQUATTER ('CLETUS') — OUTER INTERCOM",
      intro: "An armored peep-slit clanks open in the frost-rimed blast door. Whiskey fumes—or something splashed to smell like it—drift out alongside a raspy Appalachian cackle: \"Hold yer horses, snow-runner! Ain't cycling these outer dogs fer rocks-fer-brains raiders. Found me a moldy book by the stove... answer me this right, or freeze with the crows!\"",
      passLine: "\"Well butter my biscuits... ya actually read books! Hold tight, un-dogging the outer seal. Come on in outta the sleet—just watch the steam pipe!\"",
      failLine: "\"Ehhh, wrong as wet gunpowder! Lucky fer you I need an extra pair o' hands on my leaky boiler pipe anyway. Git inside 'fore my toes freeze, an' pay sharper attention!\""
    },
    2: {
      title: "CHECKPOINT 02 // TRANSIT LOCK 02 GATE (-20m → -50m)",
      speaker: "\"CLETUS\" — LEANING ON HIS MICROMETER PIPE WRENCH",
      intro: "Cletus hooks a thumb into his grease-stained overalls, tapping that suspiciously calibrated pipe wrench against Transit Lock 02: \"Pipes ain't screechin' no more—mighty obliged. Tell ya what, 'fore I buzz the Munitions Spine, chew on another head-scratcher I heard cracklin' over shortwave...\"",
      passLine: "\"Hot dog, clean bullseye! —Er, affirmative, solid recall. *Hic*... I mean, yer smarter'n ya look! Head on down the rail spine!\"",
      failLine: "\"Oof, swing an' a miss, friend. Good thing ya handled them steam valves steady, or I'd bounce ya back topside. Watch yer head on the sloped rails!\""
    },
    3: {
      title: "CHECKPOINT 03 // MID-SPINE INTERCOM BOX (-50m → -90m)",
      speaker: "WALL INTERCOM — DRAWL SLIPPING AT -50m",
      intro: "With the 90-amp sub-bus humming cleanly, the rusted wall speaker clicks live. For a second the fake slur almost vanishes: \"Clean load distribution on Bus B—ninety amps right on the curve. *Ahem*... Shoot, what I meant was, answer me one deeper riddle 'fore I drop the magnetic lock to the ninety-meter sump!\"",
      passLine: "\"Outstanding. Crisp fundamentals under dim lighting—that's what keeps a boat alive. ...Uh, git movin' down to the big springs, stranger!\"",
      failLine: "\"Negative—check your fundamentals on that one. Still, your 90-amp load routing bought you passage to Level 3. Stay sharp at the sump!\""
    },
    4: {
      title: "CHECKPOINT 04 // FINAL SANCTUARY CHALLENGE-RESPONSE (-90m → -130m)",
      speaker: "CHIEF VANCE — INNER SUBMARINE COLLAR COMMS",
      intro: "The heavy submarine dogging bolts retract with a deep, oiled clunk. Over a crystal-clear bulkhead speaker, the backwoods drawl drops away almost completely: \"You handled the sump surge under pressure. One final challenge-response before I cycle the inner shock seal at minus-130 meters. Let's see that mind at full depth.\"",
      passLine: "\"Challenge-response verified. Welcome aboard. Stand clear of the inner coaming—cycling Sanctuary atmosphere now.\"",
      failLine: "\"Missed the mark on the final query—let's check your full descent record against closed-loop clearance thresholds...\""
    }
  };

  const RUNGS = [
    { id: 1, depth: "0m",    name: "Surface: The Carapace",      marker: [165, 30]  },
    { id: 2, depth: "-20m",  name: "L1: Decontamination Throat", marker: [145, 64]  },
    { id: 3, depth: "-50m",  name: "L2: The Munitions Spine",    marker: [160, 103] },
    { id: 4, depth: "-90m",  name: "L3: Pressure Lock & Sump",   marker: [130, 153] },
    { id: 5, depth: "-130m", name: "Deep Core: The Sanctuary",   marker: [205, 202] }
  ];

  // Clue Catalog
  const CLUE_DB = {
    cupola: {
      title: "Retractable 155mm Sensor Cupola",
      desc: "Matte-black ferro-steel dome inspired by old Verdun gun turrets. Dual millimeter-wave beams sweep across the trench every few seconds.",
      note: "Surface turrets run automated kinetic sweeps—no human gunners wasted topside."
    },
    barrier: {
      title: "Rusted Kinetic Blast Barrier",
      desc: "Cratered composite ribs jut from the snow. Scavenger breach charges barely scorched the outer glacis.",
      note: "Outer shell absorbed heavy bombardment without cracking the inner massif."
    },
    strobe: {
      title: "Dying Amber Perimeter Strobe",
      desc: "The strobe flickers at 1.4 Hz—matching a harmonic stutter in the left turret's radar return! Timing a dash with the strobe widens your safe crossing window.",
      note: "Amber strobe harmonic desyncs turret sweep window (+Tactical Timing Advantage)."
    },
    wrench: {
      title: "Cletus's Heavy Pipe Wrench",
      desc: "Beneath grease smudges on the handle, laser-clean micrometer hash-marks are etched to thousandths of an inch. No backwoods looter carries a calibrated Navy machinist's tool.",
      note: "Gatekeeper's wrench carries precision micrometer hash-marks."
    },
    boots: {
      title: "Mismatched Insulated Boots",
      desc: "His overalls are ragged, yet both boots are laced in a strict, crisp U.S. Navy submarine damage-control ladder pattern for rapid kick-off.",
      note: "Cletus laces his boots in regulation Navy submarine ladder-pattern."
    },
    flask: {
      title: "Dented Flask & Stanchion Tapping",
      desc: "Raw moonshine reeks from his poncho collar, yet dark chicory coffee steam rises from the flask lip—and his 'drunken' wrench taps spell Morse code: C-L-E-A-R?",
      note: "Flask holds hot chicory coffee; moonshine is splashed as camouflage while tapping Morse code."
    },
    intercom: {
      title: "Rusted Wall Intercom & Munitions Rail",
      desc: "Narrow-gauge magnetic tracks mirror Fort Douaumont's shell railways. Over the speaker, Cletus sings: 'Forty gallons down the ice-cold creek / Thirty-five sighs so the air don't reek / Fifteen mules hold the iron track tight / Kill the parlor stove dead in the night!'",
      note: "Song cipher: Chilled-Water 40A, CO2 Scrubbers 35A, Mag-Rail 15A, Aux Heaters 0A."
    },
    conduit: {
      title: "Color-Coded Sub-Bus Trunking",
      desc: "Behind the flaking concrete paint, these trunk lines use mil-spec closed-loop submarine power tagging rated at a strict 90A optimal / 100A trip threshold.",
      note: "Sub-bus main breaker trips above 100A; song cipher totals 90A cleanly."
    },
    springs: {
      title: "Massif Shock-Absorber Springs",
      desc: "Colossal hydraulic isolation coils suspend the entire deeper core inside carved bedrock so orbital kinetic strikes cannot shear the inner hull.",
      note: "Deep Core sits on hydraulic isolation springs—step 1 requires locking dampeners."
    },
    commslip: {
      title: "Intercom Drawl Slip",
      desc: "When the sump sensor spiked, Cletus barked: 'Belay that—differential spike on Frame Four Sump! Uh... I mean, watch yer muddy boots!' Pure Navy propulsion-plant instinct.",
      note: "'Cletus' slipped into crisp Navy damage-control terminology under pressure."
    },
    lounge_hydro: {
      title: "Recessed Hydroponic Herb Alcoves",
      desc: "Warm full-spectrum light ribs nurture cascading sweet basil, rosemary, dwarf citrus, and mint—scrubbing trace CO2 while perfuming the air.",
      note: "Sanctuary hydroponics blend closed-loop oxygen renewal with living greenery."
    },
    lounge_books: {
      title: "Floor-to-Ceiling Physical Library",
      desc: "Hardbound engineering manuals sit beside worn leather classics—Melville, Asimov, Shakespeare, and histories of Verdun—anchored behind subtle shock-lips.",
      note: "Physical books preserved alongside LCARS archives for psychological warmth."
    },
    lounge_lcars: {
      title: "Closed-Loop Atmospheric LCARS Display",
      desc: "Amber and mauve touch-panels report 21.1% O2, 22.0°C ambient warmth, geothermal reactor output at 99.98% efficiency, and zero surface vibration.",
      note: "Starship-grade closed-loop telemetry maintains effortless calm 130m underground."
    },
    lounge_galley: {
      title: "Cedar & Chicory Galley Counter",
      desc: "Fresh sourdough loaves cool beside ceramic mugs of roasted chicory-arabica blend—an homage to Douaumont's historic underground boulangerie.",
      note: "Warm bread and real coffee anchor the Sanctuary's human heart."
    }
  };

  // Accurate scoring caps matching every possible point source in the descent
  const MAX_APTITUDE = 8;
  const MAX_CHARACTER = 6;

  const exported = {
    TRIVIA_SECTORS,
    TRIVIA_BANK,
    CHECKPOINT_FRAMES,
    RUNGS,
    CLUE_DB,
    MAX_APTITUDE,
    MAX_CHARACTER
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.BunkerData = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
