// ============================================================
// EXERCISE DATABASE
// id|name|exercise focus|intensity|duration (seconds)|equipment
// |recovery time (seconds)|swap slot|family (;)
// ============================================================

const EXERCISE_GROUPS = {

  "Warm Up": `
jumping-jacks|Jumping Jacks|Cardio|Low|30|None|0|Warm Up|cardio;
high-knees|High Knees|Cardio|Low|30|None|0|Warm Up|cardio;
arm-circles|Arm Circles|Mobility|Low|30|None|0|Warm Up|shoulders;
wrist-circles|Wrist Circles|Mobility|Low|30|None|0|Warm Up|wrists;
scapular-pushups|Scapular Push-Ups|Activation|Low|30|None|30|Warm Up|shoulders;
push-ups|Push-Ups|BodyWeight|Mid|15|None|45|Warm Up|upper-body;
band-pull-aparts|Band Pull-Aparts|Activation|Low|30|Resistance Band|30|Warm Up|shoulders;
dead-hang|Dead Hang|Activation|Low|20|Pull-Up Bar|60|Warm Up|fingers;
cat-cow|Cat-Cow|Mobility|Low|30|Mat|0|Warm Up|spine;
bodyweight-squats|Bodyweight Squats|Activation|Low|15|None|30|Warm Up|legs;
glute-bridges|Glute Bridges|Activation|Low|15|Mat|30|Warm Up|glutes;
inch-worms|Inchworms|Mobility|Low|30|None|30|Warm Up|full-body;
`,

  "Strength/Power": `
pull-ups|Pull-Ups|Pulling Strength|High|8|Pull-Up Bar|120|Pulling|upper-body;
weighted-pull-ups|Weighted Pull-Ups|Max Strength|High|6|Pull-Up Bar and Weight|180|Pulling|upper-body;
scapular-pull-ups|Scapular Pull-Ups|Shoulder Strength|Mid|10|Pull-Up Bar|60|Pulling|shoulders;
chin-ups|Chin-Ups|Pulling Strength|High|8|Pull-Up Bar|120|Pulling|upper-body;
inverted-rows|Inverted Rows|Pulling Strength|Mid|12|Bar or Rings|90|Pulling|upper-body;
push-ups-strength|Push-Ups|Pushing Strength|Mid|15|None|60|Pushing|upper-body;
diamond-pushups|Diamond Push-Ups|Pushing Strength|Mid|10|None|60|Pushing|upper-body;
dips|Dips|Pushing Strength|High|10|Parallel Bars|120|Pushing|upper-body;
explosive-pullups|Explosive Pull-Ups|Power|High|5|Pull-Up Bar|180|Power|upper-body;
campus-board-ladders|Campus Board Ladders|Contact Power|High|5|Campus Board|240|Power|fingers;
box-jumps|Box Jumps|Explosive Power|Mid|10|Plyometric Box|90|Power|legs;
burpees|Burpees|Full Body Power|High|10|None|90|Power|full-body;
hanging-leg-raises|Hanging Leg Raises|Core Strength|Mid|12|Pull-Up Bar|60|Core|core;
hollow-body-hold|Hollow Body Hold|Core Strength|Mid|30|Mat|60|Core|core;
plank|Plank|Core Stability|Low|45|Mat|30|Core|core;
side-plank|Side Plank|Core Stability|Low|30|Mat|30|Core|core;
single-leg-squats|Pistol Squats|Leg Strength|High|8|None|90|Legs|legs;
`,

  "Mobility": `
shoulder-dislocates|Shoulder Pass-Throughs|Shoulder Mobility|Low|30|Resistance Band|0|Shoulders|shoulders;
thoracic-rotations|Thoracic Rotations|Spinal Mobility|Low|30|Mat|0|Spine|spine;
wrist-flexor-stretch|Wrist Flexor Stretch|Wrist Mobility|Low|30|None|0|Wrists|wrists;
wrist-extensor-stretch|Wrist Extensor Stretch|Wrist Mobility|Low|30|None|0|Wrists|wrists;
forearm-pronation|Forearm Pronation and Supination|Forearm Mobility|Low|30|Light Dumbbell|0|Forearms|forearms;
downward-dog|Downward Dog|Shoulder Mobility|Low|30|Mat|0|Shoulders|shoulders;
worlds-greatest-stretch|World's Greatest Stretch|Hip Mobility|Low|45|None|0|Hips|hips;
deep-squat-hold|Deep Squat Hold|Hip Mobility|Low|45|None|0|Hips|hips;
hip-flexor-stretch|Hip Flexor Stretch|Hip Mobility|Low|30|Mat|0|Hips|hips;
pigeon-stretch|Pigeon Stretch|Hip Mobility|Low|30|Mat|0|Hips|hips;
hamstring-stretch|Hamstring Stretch|Leg Mobility|Low|30|None|0|Legs|legs;
ankle-mobility|Ankle Rocks|Ankle Mobility|Low|30|None|0|Ankles|ankles;
calf-stretch|Calf Stretch|Ankle Mobility|Low|30|Wall|0|Ankles|ankles;
`,

  "Endurance": `
easy-bouldering|Easy Continuous Bouldering|Climbing Endurance|Mid|600|Climbing Wall|180|Climbing Endurance|climbing;
four-by-four|4x4 Bouldering|Climbing Endurance|High|900|Climbing Wall|300|Climbing Endurance|climbing;
ARC-training|ARC Training|Aerobic Endurance|Low|1200|Climbing Wall|180|Aerobic|climbing;
traversing|Wall Traversing|Climbing Endurance|Mid|300|Climbing Wall|120|Climbing Endurance|climbing;
easy-lead-laps|Easy Lead Laps|Climbing Endurance|Mid|600|Climbing Wall and Rope|180|Climbing Endurance|climbing;
interval-bouldering|Bouldering Intervals|Power Endurance|High|300|Climbing Wall|180|Power Endurance|climbing;
rowing|Rowing Machine|Cardio Endurance|Mid|600|Rowing Machine|120|Cardio|cardio;
cycling|Stationary Cycling|Cardio Endurance|Low|900|Exercise Bike|60|Cardio|cardio;
running|Running|Cardio Endurance|Mid|900|Running Shoes|120|Cardio|cardio;
skipping|Skipping|Cardio Endurance|Mid|300|Skipping Rope|90|Cardio|cardio;
`,

  "Finger Training": `
open-hand-hang|Open Hand Hang|Finger Strength|High|7|Hangboard|180|Finger Strength|open-hand;
half-crimp-hang|Half Crimp Hang|Finger Strength|High|7|Hangboard|180|Finger Strength|half-crimp;
full-crimp-hang|Full Crimp Hang|Finger Strength|High|5|Hangboard|180|Finger Strength|full-crimp;
three-finger-drag|Three Finger Drag Hang|Finger Strength|High|7|Hangboard|180|Finger Strength|three-finger;
repeaters|Hangboard Repeaters|Finger Endurance|High|7|Hangboard|180|Finger Endurance|repeaters;
max-hangs|Maximum Hangs|Max Finger Strength|High|10|Hangboard|240|Max Strength|max-hangs;
edge-ladders|Hangboard Edge Ladders|Finger Strength|Mid|30|Hangboard|120|Finger Endurance|edge-ladders;
pinch-block|Pinch Block Holds|Pinch Strength|High|10|Pinch Block|120|Pinch|pinch;
plate-pinches|Plate Pinches|Pinch Strength|Mid|20|Weight Plates|90|Pinch|pinch;
towel-hangs|Towel Hangs|Grip Strength|Mid|15|Pull-Up Bar and Towel|120|Grip|grip;
rice-bucket|Rice Bucket Training|Forearm Conditioning|Low|60|Rice Bucket|30|Forearms|forearms;
wrist-curls|Wrist Curls|Forearm Strength|Mid|12|Dumbbell|60|Forearms|forearms;
`,

  // Emil Abrahamsson's feet-on-floor "no-hangs"
  "Emil No-Hangs": `
emil-half-crimp|No-Hang Half Crimp (14-20 mm)|Tendon Loading|Low|10|Hangboard|50|Finger Warm Up|emil;
emil-drag|No-Hang Three Finger Drag (large edge)|Tendon Loading|Low|10|Hangboard|50|Finger Warm Up|emil;
emil-mr-open|No-Hang Middle and Ring Pocket, Open|Tendon Loading|Low|10|Hangboard|50|Finger Warm Up|emil;
emil-im-open|No-Hang Index and Middle Pocket, Open|Tendon Loading|Low|10|Hangboard|50|Finger Warm Up|emil;
emil-mr-crimp|No-Hang Middle and Ring, Half Crimp|Tendon Loading|Low|10|Hangboard|50|Finger Warm Up|emil;
emil-im-crimp|No-Hang Index and Middle, Half Crimp|Tendon Loading|Low|10|Hangboard|50|Finger Warm Up|emil;
`
};


// ============================================================
// PARSE EXERCISES
// ============================================================

const EXERCISES = {};

for (const [group, rows] of Object.entries(EXERCISE_GROUPS)) {
  EXERCISES[group] = rows
    .split(";")
    .map(row => row.trim())
    .filter(Boolean)
    .map(row => {
      const [
        id,
        name,
        exerciseFocus,
        intensity,
        duration,
        equipment,
        recoveryTime,
        slot,
        family
      ] = row.split("|");

      return {
        id,
        name,
        exerciseFocus,
        intensity,
        duration: Number(duration),
        equipment,
        recoveryTime: Number(recoveryTime),
        slot,
        family
      };
    });
}


// ============================================================
// SESSION DATABASE
// name|exercise categories (comma separated)|minutes|intensity:reps|method
// ============================================================

const SESSION_TEXT = `

Emil No-Hangs|Emil No-Hangs|10|Low:1|Feet stay on the floor. Pull gently, about 40 to 50 percent effort, for 10 seconds, then rest 50. Can be done up to twice a day, at least 6 hours apart.

General Warm Up|Warm Up|10|Low:1|Complete each warm-up exercise once, focusing on controlled movement and gradually increasing intensity.

Climbing Strength|Warm Up,Strength/Power|45|High:1|Complete the warm-up followed by the selected strength exercises. Rest fully between demanding sets.

Climbing Mobility|Mobility|15|Low:1|Complete each mobility exercise with controlled movement and no forced end ranges.

Aerobic Climbing Endurance|Endurance|30|Mid:1|Maintain continuous easy climbing at a conversational effort. Rest before form deteriorates.

4x4 Boulder Session|Warm Up,Endurance|45|High:4|Select four boulder problems around two to three grades below your maximum. Climb all four consecutively with minimal rest, then rest 3 to 5 minutes. Repeat for four total rounds (16 climbs).

Finger Strength Session|Warm Up,Finger Training|30|High:1|After warming up thoroughly, complete the selected hangboard exercises with full recovery between attempts.

`;


const SESSIONS = SESSION_TEXT
  .trim()
  .split("\n")
  .map(row => row.trim())
  .filter(Boolean)
  .map(row => {
    const [name, exercises, mins, intensity, steps] = row.split("|");

    return {
      name,
      exercises: exercises.split(",").map(s => s.trim()),
      mins: Number(mins),
      intensity: intensity.split(" ").map(s => {
        const [k, g] = s.split(":");
        return [k, Number(g)];
      }),
      steps
    };
  });


// ============================================================
// EXPORTS
// ============================================================

if (typeof module !== "undefined") {
  module.exports = {
    EXERCISE_GROUPS,
    EXERCISES,
    SESSIONS
  };
}
