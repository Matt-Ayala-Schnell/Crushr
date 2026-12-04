// Original exercise illustrations, drawn as SVG so they work offline.
// Black = body, blue = far-side limbs, red = equipment and the working part.
const K = "#000", B = "#1740d6", R = "#e0121d";
const ln = (pts, c = K, w = 6) => `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r = 6.5, c = K) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const box = (x, y, w, h, c = R) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const floor = box(6, 82, 108, 2.5, K), mat = box(8, 80, 104, 4, B);
const bar = box(22, 8, 76, 4), board = box(30, 6, 60, 12);
const rope = d => `<path d="${d}" fill="none" stroke="${R}" stroke-width="2.5" stroke-linecap="round"/>`;
const arrow = (d, tip) => rope(d) + `<polygon points="${tip}" fill="${R}"/>`;
const wall = `<path d="M92 4 L112 4 L112 84 L84 84 Z" fill="${B}"/>` + [[100,16],[96,34],[105,46],[92,60],[101,72]].map(p => dot(...p, 3, R)).join("");
const bell = (x, y) => box(x - 8, y - 2, 16, 4, K) + box(x - 10, y - 6, 4, 12) + box(x + 6, y - 6, 4, 12);
// fig(head, neck, hip, nearArm, farArm, nearLeg, farLeg) - limbs are "x,y x,y"
function fig(h, n, p, a, a2, l, l2) {
  const N = n.join(","), P = p.join(",");
  return ln(`${N} ${a2}`, B, 5) + ln(`${P} ${l2}`, B, 5.5) + ln(`${N} ${P}`, K, 9) + ln(`${P} ${l}`) + ln(`${N} ${a}`, K, 5) + dot(...h);
}
const hang = (legs = ["55,64 54,78", "65,64 66,78"], dy = 0, arms = ["46,24 42,13", "74,24 78,13"]) => fig([60, 24 + dy], [60, 34 + dy], [60, 52 + dy], arms[0], arms[1], legs[0], legs[1]);
const pulled = fig([60, 16], [60, 26], [60, 46], "42,30 42,12", "78,30 78,12", "56,60 52,72", "66,60 68,72");

// Hand drawings: which fingers work (index..little) and how bent they are
function grip(shape, on) {
  const side = { open: "14,18 30,28 40,46 44,58", half: "14,18 26,30 44,30 44,58", full: "14,18 24,28 34,16 44,58", drag: "14,14 28,30 38,46 44,60" }[shape];
  const thumb = shape === "full" ? ln("20,26 36,15", B, 6) : "";
  const front = [0, 1, 2, 3].map(i => ln(`${70 + i * 11},24 ${70 + i * 11},${[58, 62, 60, 54][i]}`, on[i] ? R : "#c9ccd6", 8)).join("");
  const palm = ln("72,68 101,68", K, 14) + ln("87,72 87,90", K, 18);
  return box(30, 58, 24, 12, B) + ln("8,8 14,18", K, 11) + ln(side, K, 7) + thumb + palm + front + box(62, 18, 50, 9, K);
}
const forearm = extra => ln("12,56 62,52", K, 13) + ln("62,52 78,50", K, 11) + extra;
const plank = fig([27, 52], [38, 58], [68, 64], "34,78 20,78", "40,78 28,78", "86,71 104,79", "84,73 100,80");
const press = (low, hands = ["34,66 36,80", "44,66 48,80"]) => low ? fig([24, 62], [36, 67], [66, 72], "48,60 36,80", "56,62 48,80", "85,76 104,80", "83,77 100,80") : fig([27, 42], [38, 49], [68, 63], hands[0], hands[1], "86,72 104,80", "84,73 100,80");
const squat = fig([55, 30], [55, 41], [46, 62], "68,48 84,46", "70,52 86,52", "70,60 62,80", "66,66 52,80");
const stand = (a, a2) => fig([60, 17], [60, 28], [60, 52], a, a2, "54,67 52,80", "66,67 68,80");

const POSES = {
  jacks: floor + stand("44,22 38,6", "76,22 82,6").replace(/54,67 52,80/, "46,66 36,80").replace(/66,67 68,80/, "74,66 84,80"),
  highknees: floor + fig([56, 18], [56, 29], [56, 52], "68,38 76,28", "44,40 40,52", "76,50 76,68", "54,66 52,80"),
  armcircles: floor + stand("40,30 20,28", "80,30 100,28") + arrow("M14 40 A14 14 0 1 1 28 18", "28,12 36,22 24,23") + arrow("M106 40 A14 14 0 1 0 92 18", "92,12 84,22 96,23"),
  wristcircles: forearm(ln("78,50 94,38", K, 8)) + arrow("M84 26 A22 22 0 1 1 84 74", "84,68 74,74 85,80"),
  scappush: floor + press(false) + arrow("M52 42 L52 24", "52,18 46,28 58,28"),
  pushup: floor + press(true) + arrow("M96 62 L96 38", "96,32 90,42 102,42"),
  diamond: floor + press(true, ["40,66 42,80", "46,64 42,80"]) + `<polygon points="42,70 50,80 42,88 34,80" fill="${R}"/>`,
  pullapart: floor + stand("42,34 24,32", "78,34 96,32") + rope("M24 32 L96 32"),
  deadhang: bar + hang(["57,67 56,80", "63,67 64,80"]),
  catcow: mat + fig([22, 50], [36, 47], [80, 52], "36,63 34,79", "42,63 44,79", "80,78 100,79", "86,76 108,78") + rope("M36 36 Q58 16 82 40"),
  squat: floor + squat,
  bridge: mat + fig([18, 72], [30, 74], [62, 52], "44,79 60,79", "40,78 52,78", "84,50 88,79", "78,54 80,79") + arrow("M62 38 L62 20", "62,14 56,24 68,24"),
  inchworm: floor + fig([40, 62], [48, 54], [70, 30], "36,68 26,80", "42,68 34,80", "82,56 92,80", "76,56 82,80"),
  pullup: bar + pulled + arrow("M102 54 L102 28", "102,20 96,31 108,31"),
  weighted: bar + pulled + rope("M60 46 L60 66") + dot(60, 74, 10, R),
  scappull: bar + hang(undefined, -4) + arrow("M100 46 L100 28", "100,22 95,31 105,31"),
  chinup: bar + fig([60, 16], [60, 26], [60, 48], "54,40 54,12", "66,40 66,12", "56,63 52,76", "64,63 68,76"),
  row: floor + box(30, 20, 4, 62, B) + dot(32, 22, 5, R) + fig([38, 36], [48, 43], [74, 60], "42,30 34,22", "46,32 34,22", "90,70 108,80", "88,72 104,80"),
  dips: box(24, 46, 72, 4) + box(28, 50, 4, 32, B) + box(88, 50, 4, 32, B) + fig([60, 16], [60, 27], [60, 52], "42,36 42,46", "78,36 78,46", "56,66 66,74", "66,64 76,70"),
  explosive: bar + fig([60, 8], [60, 19], [60, 40], "42,24 40,10", "78,24 80,10", "48,52 56,66", "72,52 66,68") + arrow("M104 66 L104 26", "104,18 97,30 111,30") + ln("24,56 24,72", R, 3) + ln("34,62 34,78", R, 3),
  campus: box(34, 6, 5, 76, B) + box(82, 6, 5, 76, B) + [14, 32, 50, 68].map(y => box(39, y, 43, 4)).join("") + fig([60, 36], [60, 45], [60, 63], "48,30 48,15", "74,46 72,33", "54,74 50,84", "66,74 70,84"),
  boxjump: floor + box(68, 56, 40, 26) + fig([48, 18], [48, 29], [44, 47], "62,30 72,18", "34,34 24,26", "62,46 62,58", "48,60 36,62"),
  burpee: floor + press(false) + arrow("M96 52 L96 16", "96,10 90,20 102,20"),
  legraise: bar + fig([50, 28], [52, 38], [54, 60], "48,24 48,12", "62,24 64,12", "76,56 98,50", "76,62 96,58"),
  hollow: mat + fig([24, 58], [35, 63], [66, 74], "20,56 6,48", "22,60 8,54", "86,68 108,58", "84,70 104,62"),
  plank: mat + plank,
  sideplank: mat + fig([28, 36], [38, 45], [68, 62], "38,78 52,78", "40,28 40,10", "88,71 108,79", "86,68 106,74"),
  pistol: floor + fig([48, 28], [50, 39], [42, 62], "66,44 82,42", "68,50 84,50", "76,60 106,58", "66,66 52,80"),
  passthrough: floor + stand("44,18 30,5", "76,18 90,5") + rope("M30 5 L90 5") + arrow("M98 14 Q110 30 100 46", "98,52 96,40 107,45"),
  thoracic: mat + fig([30, 44], [42, 49], [76, 54], "50,28 62,16", "40,64 38,79", "76,78 98,79", "80,76 104,78") + arrow("M68 14 Q82 22 80 38", "79,44 73,34 85,34"),
  wristflex: forearm(ln("78,50 82,26", K, 8) + ln("100,34 84,30", B, 6) + arrow("M96 18 L76 18", "70,18 80,12 80,24")),
  wristext: forearm(ln("78,52 82,76", K, 8) + ln("100,68 84,72", B, 6) + arrow("M96 84 L76 84", "70,84 80,78 80,89")),
  pronation: forearm(box(76, 20, 5, 36, K) + box(66, 12, 25, 11) + arrow("M96 24 A22 22 0 0 1 98 62", "92,68 104,67 99,56")),
  downdog: floor + fig([40, 58], [46, 50], [68, 26], "34,66 22,80", "40,68 30,80", "84,52 98,80", "80,54 90,80"),
  worlds: floor + fig([42, 26], [46, 37], [60, 60], "44,16 40,6", "42,58 40,80", "36,58 30,80", "84,72 108,80"),
  deepsquat: floor + fig([60, 32], [60, 43], [60, 70], "44,58 58,56", "76,58 62,56", "36,60 44,81", "84,60 76,81"),
  hipflexor: mat + fig([56, 15], [56, 26], [58, 52], "50,40 62,48", "66,40 66,50", "34,56 34,79", "74,76 102,79") + arrow("M60 62 L40 66", "34,67 44,59 45,71"),
  pigeon: mat + fig([40, 27], [45, 38], [58, 66], "38,56 34,79", "52,58 48,79", "32,72 54,79", "84,74 110,79"),
  hamstring: floor + fig([70, 40], [62, 44], [38, 48], "70,60 80,70", "66,62 76,72", "62,66 88,80", "38,66 36,80"),
  ankle: floor + wall + fig([54, 20], [56, 31], [52, 54], "72,38 94,36", "74,44 94,44", "76,62 72,81", "40,68 24,81"),
  calf: floor + wall + fig([66, 24], [62, 34], [48, 55], "78,36 94,28", "78,44 94,38", "66,64 66,81", "32,68 16,81"),
  climb: wall + fig([66, 28], [66, 39], [58, 58], "80,32 96,34", "78,48 92,60", "78,54 92,72", "52,72 44,82"),
  traverse: box(4, 4, 112, 80, B) + [[16,24],[34,16],[100,22],[84,34],[22,66],[96,66],[50,74]].map(p => dot(...p, 3.5, R)).join("") + `<g stroke="#fff" fill="#fff">${fig([60,26],[60,36],[60,54],"42,30 28,22","78,34 94,26","40,56 30,70","78,58 88,70").replace(/#000|#1740d6/g,"#fff")}</g>` + arrow("M44 12 L72 12", "80,12 70,6 70,18"),
  rope: wall + fig([62, 28], [62, 39], [56, 58], "76,28 94,18", "76,48 92,50", "76,56 92,72", "48,72 44,82") + rope("M104 2 Q70 30 58 58 T34 84"),
  rowing: floor + box(14, 70, 92, 4, B) + dot(100, 58, 12, R) + fig([38, 30], [42, 41], [44, 66], "56,52 68,50", "52,56 66,54", "66,46 84,68", "62,50 78,68") + rope("M68 50 L96 56"),
  cycle: dot(30, 66, 16, B) + dot(30, 66, 11, "#fff") + dot(90, 66, 16, B) + dot(90, 66, 11, "#fff") + ln("30,66 52,50 84,42 90,66 62,66 52,50", R, 3) + fig([72, 14], [68, 25], [52, 46], "80,34 86,40", "78,36 84,42", "70,54 62,70", "66,50 58,60"),
  run: floor + fig([68, 18], [64, 28], [54, 50], "78,40 90,32", "46,32 40,46", "76,58 72,78", "40,64 20,60"),
  skip: floor + stand("46,40 32,46", "74,40 88,46") + rope("M32 46 C0 100 120 100 88 46"),
  openhand: grip("open", [1, 1, 1, 1]), halfcrimp: grip("half", [1, 1, 1, 1]), fullcrimp: grip("full", [1, 1, 1, 1]), drag: grip("drag", [1, 1, 1, 0]),
  mrOpen: grip("open", [0, 1, 1, 0]), imOpen: grip("open", [1, 1, 0, 0]), mrCrimp: grip("half", [0, 1, 1, 0]), imCrimp: grip("half", [1, 1, 0, 0]),
  repeaters: board + hang(undefined, 2) + arrow("M96 38 A14 14 0 1 1 94 62", "90,57 88,69 100,66"),
  maxhang: board + hang(undefined, 2) + rope("M60 54 L60 68") + dot(60, 76, 9, R),
  ladders: board + [26, 40, 54].map((x, i) => box(x + 8, 9, 10, 3 + i * 2, "#fff")).join("") + hang(undefined, 2) + arrow("M102 58 L102 30", "102,23 96,33 108,33"),
  pinch: box(40, 50, 40, 28) + ln("22,10 38,28 38,62", K, 9) + ln("98,10 82,34 82,62", B, 9) + ln("22,10 70,12 82,34", K, 7),
  plates: dot(60, 56, 26, B) + dot(60, 56, 6, "#fff") + ln("30,6 48,24 48,44", K, 9) + ln("84,6 72,26 72,44", B, 9),
  towel: bar + box(40, 10, 7, 34, B) + box(73, 10, 7, 34, B) + hang(undefined, 6, ["48,38 44,30", "72,38 76,30"]),
  rice: `<path d="M28 44 L92 44 L84 84 L36 84 Z" fill="${B}"/>` + ln("30,6 52,30 60,56", K, 11) + ln("60,56 52,66", K, 5) + ln("60,56 70,66", K, 5) + [[38,48],[48,45],[72,47],[82,50],[44,54],[76,56]].map(p => dot(...p, 2, "#fff")).join(""),
  curl: box(8, 62, 56, 22, B) + forearm(ln("78,50 88,36", K, 9) + bell(88, 36) + arrow("M104 56 L104 30", "104,22 98,33 110,33")),
  glides: ln("26,82 36,56", K, 14) + ln("36,56 40,22 54,22 52,34", K, 7) + ln("36,56 60,34 72,48", B, 7) + arrow("M66 14 Q92 18 94 44", "93,52 87,41 99,41"),
  extensor: ln("40,86 58,66", K, 14) + [[26,34],[46,18],[70,18],[90,34]].map(p => ln(`58,66 ${p}`, K, 7)).join("") + `<ellipse cx="58" cy="36" rx="30" ry="12" fill="none" stroke="${R}" stroke-width="3"/>`,
  putty: ln("12,70 44,56", K, 14) + dot(64, 48, 19, R) + ln("44,56 54,28 76,30", K, 7) + ln("44,56 58,72 80,66", K, 7),
  footHang: board + floor + fig([56, 32], [58, 42], [62, 58], "48,28 44,14", "70,28 74,14", "76,64 76,81", "56,70 52,81"),
  extrot: floor + stand("48,44 30,36", "70,40 70,52") + rope("M30 36 L82 46") + arrow("M26 56 Q14 44 22 28", "27,22 15,26 24,34"),
  iyt: mat + fig([30, 66], [42, 70], [72, 74], "28,56 14,46", "46,52 44,36", "90,76 110,78", "90,78 108,80") + arrow("M12 34 L12 18", "12,12 6,22 18,22"),
  serratus: mat + fig([24, 40], [37, 44], [74, 48], "37,62 36,79", "44,62 44,79", "74,78 100,79", "80,76 104,78") + arrow("M54 36 L54 18", "54,12 48,22 60,22"),
  abduct: mat + fig([20, 60], [32, 66], [64, 72], "30,78 46,78", "20,74 12,64", "86,58 108,44", "86,76 108,78") + arrow("M104 66 L98 54", "95,48 94,60 104,55"),
  clam: mat + fig([20, 60], [32, 66], [60, 72], "30,78 46,78", "20,74 12,64", "76,50 92,74", "80,78 96,76") + arrow("M88 56 Q92 40 80 32", "73,29 86,27 80,39"),
  hips9090: mat + fig([52, 24], [52, 35], [54, 66], "38,52 28,70", "68,52 78,70", "30,70 42,80", "84,68 100,80") + arrow("M38 14 Q58 4 78 16", "83,21 70,19 77,9")
};

const ART_FOR_ID = {
  "jumping-jacks": "jacks", "high-knees": "highknees", "arm-circles": "armcircles", "wrist-circles": "wristcircles", "scapular-pushups": "scappush", "push-ups": "pushup", "band-pull-aparts": "pullapart", "dead-hang": "deadhang", "cat-cow": "catcow", "bodyweight-squats": "squat", "glute-bridges": "bridge", "inch-worms": "inchworm",
  "pull-ups": "pullup", "weighted-pull-ups": "weighted", "scapular-pull-ups": "scappull", "chin-ups": "chinup", "inverted-rows": "row", "push-ups-strength": "pushup", "diamond-pushups": "diamond", "dips": "dips", "explosive-pullups": "explosive", "campus-board-ladders": "campus", "box-jumps": "boxjump", "burpees": "burpee", "hanging-leg-raises": "legraise", "hollow-body-hold": "hollow", "plank": "plank", "side-plank": "sideplank", "single-leg-squats": "pistol",
  "shoulder-dislocates": "passthrough", "thoracic-rotations": "thoracic", "wrist-flexor-stretch": "wristflex", "wrist-extensor-stretch": "wristext", "forearm-pronation": "pronation", "downward-dog": "downdog", "worlds-greatest-stretch": "worlds", "deep-squat-hold": "deepsquat", "hip-flexor-stretch": "hipflexor", "pigeon-stretch": "pigeon", "hamstring-stretch": "hamstring", "ankle-mobility": "ankle", "calf-stretch": "calf",
  "easy-bouldering": "climb", "four-by-four": "climb", "ARC-training": "traverse", "traversing": "traverse", "easy-lead-laps": "rope", "interval-bouldering": "climb", "rowing": "rowing", "cycling": "cycle", "running": "run", "skipping": "skip",
  "open-hand-hang": "openhand", "half-crimp-hang": "halfcrimp", "full-crimp-hang": "fullcrimp", "three-finger-drag": "drag", "repeaters": "repeaters", "max-hangs": "maxhang", "edge-ladders": "ladders", "pinch-block": "pinch", "plate-pinches": "plates", "towel-hangs": "towel", "rice-bucket": "rice", "wrist-curls": "curl",
  "emil-half-crimp": "halfcrimp", "emil-drag": "drag", "emil-mr-open": "mrOpen", "emil-im-open": "imOpen", "emil-mr-crimp": "mrCrimp", "emil-im-crimp": "imCrimp"
};
const ART_FOR_NAME = {
  "Tendon glides": "glides", "Finger extensor band opens": "extensor", "Soft putty or ball squeeze": "putty", "Feet-on-floor open-hand hang": "footHang",
  "Isometric wrist flexion": "wristflex", "Slow wrist curls": "curl", "Forearm pronation (hammer rotations)": "pronation",
  "Isometric wrist extension": "wristext", "Slow reverse wrist curls": "curl", "Forearm supination (hammer rotations)": "pronation",
  "Band external rotation": "extrot", "Prone I-Y-T raises": "iyt", "Quadruped serratus push-up": "serratus", "Scapular pulls, feet assisted": "footHang",
  "Wrist circles, controlled": "wristcircles", "Isometric wrist holds (4 directions)": "wristext", "Light forearm rotations": "pronation",
  "Glute bridges": "bridge", "Side-lying hip abduction": "abduct", "Clamshells": "clam", "90/90 hip switches": "hips9090"
};
function art(exId, name) {
  const body = POSES[ART_FOR_ID[exId] || ART_FOR_NAME[name]];
  // Custom exercises get a plain hold rather than a misleading figure
  const fallback = `<path d="M28 58 Q22 30 52 26 Q86 18 94 44 Q100 68 66 68 Q36 72 28 58Z" fill="${B}"/>` + dot(60, 46, 6, "#fff");
  return `<svg class="art" viewBox="0 0 120 90" role="img" aria-label="${String(name).replace(/[&<>"]/g, "")} illustration">${body || fallback}</svg>`;
}
