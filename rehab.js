// Injury / rehab library. Doses are conservative starting points, not a prescription.
// row: [name, sets, target, unit ("reps"|"sec"), rest seconds, how-to]
const REHAB = [
  { id: "pulley", name: "Finger pulley strain", where: "Palm side at the base or middle of a finger",
    care: "A pop, visible bowstringing of the tendon, or major swelling needs prompt medical assessment. Avoid full crimping while rehabbing.",
    exercises: [
      ["Tendon glides", 2, 10, "reps", 30, "Move slowly from straight fingers to hook, tabletop and loose fist. Stay pain-free; no hard clenching."],
      ["Finger extensor band opens", 3, 15, "reps", 45, "Band around fingers and thumb. Open wide, return slowly."],
      ["Soft putty or ball squeeze", 2, 10, "reps", 45, "Gentle, sub-maximal squeeze held 3 seconds."],
      ["Feet-on-floor open-hand hang", 4, 10, "sec", 90, "Large edge, open hand, feet taking most of your weight. Add load gradually over weeks."]
    ] },
  { id: "golfer", name: "Inner elbow (golfer's elbow)", where: "Bony point on the inside of the elbow",
    care: "Numbness or tingling into the ring and little fingers should be checked by a physio or doctor.",
    exercises: [
      ["Isometric wrist flexion", 4, 30, "sec", 60, "Palm up, press into your other hand without moving. Moderate effort."],
      ["Slow wrist curls", 3, 12, "reps", 90, "Light dumbbell, 3 seconds up and 3 seconds down."],
      ["Forearm pronation (hammer rotations)", 3, 10, "reps", 60, "Hold a hammer, rotate slowly inward and back. Choke up to make it easier."]
    ] },
  { id: "tennis", name: "Outer elbow (tennis elbow)", where: "Bony point on the outside of the elbow",
    care: "Locking, giving way or marked swelling should be assessed.",
    exercises: [
      ["Isometric wrist extension", 4, 30, "sec", 60, "Palm down, press up into your other hand without moving."],
      ["Slow reverse wrist curls", 3, 12, "reps", 90, "Light dumbbell, 3 seconds up and 3 seconds down."],
      ["Forearm supination (hammer rotations)", 3, 10, "reps", 60, "Rotate the hammer slowly outward and back."]
    ] },
  { id: "shoulder", name: "Shoulder pain / impingement", where: "Front, top or deep in the shoulder",
    care: "Dislocation, a sudden loss of strength or being unable to raise the arm needs medical care.",
    exercises: [
      ["Band external rotation", 3, 12, "reps", 60, "Elbow at your side, rotate out slowly."],
      ["Prone I-Y-T raises", 2, 8, "reps", 60, "Face down, no or very light weight. One rep is I, Y and T."],
      ["Quadruped serratus push-up", 3, 10, "reps", 45, "On hands and knees, arms straight, spread and squeeze the shoulder blades."],
      ["Scapular pulls, feet assisted", 3, 8, "reps", 75, "Small shrug-down movement on the bar with feet supporting you."]
    ] },
  { id: "wrist", name: "Wrist pain", where: "Either side of the wrist",
    care: "Pain after a fall, or pain at the base of the thumb or little-finger side that persists, needs imaging or assessment.",
    exercises: [
      ["Wrist circles, controlled", 2, 30, "sec", 15, "Slow circles in both directions within a comfortable range."],
      ["Isometric wrist holds (4 directions)", 4, 20, "sec", 45, "Resist with the other hand: up, down, thumb side, little-finger side."],
      ["Light forearm rotations", 2, 12, "reps", 45, "Light weight, smooth turn each way."]
    ] },
  { id: "hip", name: "Hip and glute strength", where: "For weak or niggly hips: high steps, heel hooks, drop knees",
    care: "Groin catching, clicking with pain, or pain bearing weight should be assessed.",
    exercises: [
      ["Glute bridges", 3, 12, "reps", 45, "Pause 2 seconds at the top."],
      ["Side-lying hip abduction", 3, 12, "reps", 45, "Top leg slightly behind you, toes forward."],
      ["Clamshells", 3, 15, "reps", 45, "Keep the pelvis still."],
      ["90/90 hip switches", 2, 8, "reps", 30, "Slow rotation between sides, no forcing."]
    ] }
];
