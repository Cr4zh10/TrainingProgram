/* Plate Planner — calories, macros and a weak-point hypertrophy plan.
   Plain JavaScript, no build step: works on GitHub Pages as-is. */
(() => {
  'use strict';

  // ---------------------------------------------------------------- Online accounts (optional)
  // Paste your Supabase project URL and "anon" public key here to switch on sign-in and online saving
  // (see SUPABASE-SETUP.md). Leave both empty and the site works exactly as before, saving only in the browser.
  const CLOUD = { url: 'https://tsdclnwczwdkmujhhtor.supabase.co', key: 'sb_publishable_Jn03BgDXjnGN5qfLbL2XXQ_PzDG-SC0' };

  // ---------------------------------------------------------------- Equipment
  const EQUIPMENT = [
    { key: 'upper', items: [
      ['chest_press', 'Seated chest press'],
      ['incline_press', 'Incline chest press (plate-loaded)'],
      ['super_incline', 'Super-incline chest press'],
      ['decline_press', 'Decline chest press'],
      ['pec_fly', 'Pec fly machine'],
      ['rear_delt', 'Rear delt machine'],
      ['shoulder_press', 'Shoulder press'],
      ['lateral_raise', 'Lateral raise machine'],
      ['lat_pulldown', 'Lat pulldown'],
      ['seated_row', 'Seated row'],
      ['high_row', 'High row'],
      ['low_row', 'Low row'],
      ['tbar_row', 'Chest-supported T-bar row'],
      ['pullover', 'Pullover machine'],
      ['assisted', 'Assisted chin / dip'],
      ['biceps_machine', 'Biceps curl (preacher) machine'],
      ['triceps_machine', 'Triceps extension machine'],
      ['seated_dip', 'Seated dip machine'],
      ['shrug', 'Shrug machine'],
      ['ab_crunch', 'Abdominal crunch machine'],
      ['captains_chair', "Vertical knee raise (captain's chair)"],
    ]},
    { key: 'lower', items: [
      ['hack_squat', 'Hack squat'],
      ['pendulum', 'Pendulum squat'],
      ['leg_press', '45° leg press'],
      ['belt_squat', 'Belt squat'],
      ['v_squat', 'V-squat'],
      ['leg_ext', 'Leg extension'],
      ['seated_curl', 'Seated leg curl'],
      ['lying_curl', 'Lying (prone) leg curl'],
      ['kneel_curl', 'Kneeling leg curl'],
      ['hip_thrust', 'Hip thrust machine'],
      ['glute_kickback', 'Glute kickback machine'],
      ['abductor', 'Hip abductor'],
      ['adductor', 'Hip adductor'],
      ['standing_calf', 'Standing calf raise'],
      ['seated_calf', 'Seated calf raise'],
      ['back_ext', '45° back extension'],
    ]},
    { key: 'free', items: [
      ['cable', 'Cable crossover / functional trainer'],
      ['smith', 'Smith machine'],
      ['db', 'Dumbbells'],
      ['bench', 'Adjustable bench'],
    ]},
  ];
  const ALL_EQUIP = EQUIPMENT.flatMap(g => g.items.map(i => i[0]));

  // Gym presets: which machine types a brand makes (ticked by default) and what that brand calls them.
  // Hammer Strength and Panatta follow their published catalogues; names vary by model, year and region.
  const FREE_IDS = ['cable', 'smith', 'db', 'bench'];
  const HAMMER_NAMES = {
    chest_press: 'Iso-Lateral Bench Press', incline_press: 'Iso-Lateral Incline Press', super_incline: 'Iso-Lateral Super Incline Press',
    decline_press: 'Iso-Lateral Decline Chest Press', pec_fly: 'Super Fly', shoulder_press: 'Iso-Lateral Shoulder Press', lateral_raise: 'Plate Loaded Lateral Raise',
    lat_pulldown: 'Iso-Lateral Front Lat Pulldown / Wide Pulldown', seated_row: 'Iso-Lateral Row', high_row: 'Iso-Lateral High Row', low_row: 'Iso-Lateral Low Row',
    tbar_row: 'T-Bar Row', pullover: 'Plate Loaded Pullover', assisted: 'Select Assist Dip Chin', biceps_machine: 'Plate Loaded Seated Biceps',
    triceps_machine: 'MTS Iso-Lateral Triceps Extension', seated_dip: 'Plate Loaded Seated Dip', shrug: 'Seated / Standing Shrug', ab_crunch: 'Abdominal / Oblique Crunch',
    hack_squat: 'Plate Loaded Hack Squat', pendulum: 'Pendulum-X Squat', leg_press: 'Plate Loaded Linear Leg Press', belt_squat: 'Plate Loaded Belt Squat',
    v_squat: 'Plate Loaded V-Squat', leg_ext: 'Iso-Lateral Leg Extension', seated_curl: 'Plate-Loaded Seated Leg Curl', lying_curl: 'Iso-Lateral Leg Curl',
    kneel_curl: 'Iso-Lateral Kneeling Leg Curl', hip_thrust: 'Plate Loaded Glute Drive', glute_kickback: 'Select Hip and Glute', abductor: 'Hip Abductor',
    standing_calf: 'Select Standing Calf', seated_calf: 'Plate Loaded Seated Calf Raise', back_ext: 'Select Back Extension',
  };
  const PANATTA_NAMES = {
    chest_press: 'Vertical Chest Press', incline_press: 'Inclined Chest Press', super_incline: 'Super Inclined Chest Press', decline_press: 'Super Declined Chest Press',
    pec_fly: 'Middle Chest Flight Machine', shoulder_press: 'Deltoid Press', lateral_raise: 'Lateral Deltoids', rear_delt: 'Back Deltoids',
    lat_pulldown: 'Lat Pulldown Circular / Lat Machine Convergent', seated_row: 'Power Row / Rowing Machine', high_row: 'High Row', low_row: 'Low Row', tbar_row: 'T-Bar Row',
    pullover: 'Pullover Machine', shrug: 'Shrug Machine', seated_dip: 'Dips Press', biceps_machine: 'Curling Machine', triceps_machine: 'French Press / Triceps Machine',
    ab_crunch: 'Total Core Crunch Machine', hack_squat: 'Hack Squat', pendulum: 'Pendulum Squat', leg_press: 'Leg Press 45°', belt_squat: 'Belt Squat',
    leg_ext: 'Leg Extension', kneel_curl: 'Kneeling Leg Curling', hip_thrust: 'Hip Thrust', abductor: 'Standing / 3D Abductor', seated_calf: 'Seated Calf',
  };
  const NEWTECH_NAMES = { chest_press: 'Torture Wide Chest Press', seated_row: 'Torture 2-Way Row', hack_squat: 'Torture Hack Squat (Thomson)', tbar_row: 'Torture Linear T-Bar Row', belt_squat: 'Belt Squat', lat_pulldown: 'Lat Pulldown' };
  const GYMS = {
    realleader: { name: 'Realleader', prefix: 'Realleader', labels: { pec_fly: 'Pec fly / rear delt machine', rear_delt: 'Pec fly / rear delt machine (rear-delt side)' },
      have: ['chest_press', 'incline_press', 'pec_fly', 'rear_delt', 'shoulder_press', 'lateral_raise', 'lat_pulldown', 'seated_row', 'tbar_row', 'pullover', 'assisted', 'biceps_machine', 'triceps_machine', 'ab_crunch', 'captains_chair',
        'hack_squat', 'pendulum', 'leg_press', 'leg_ext', 'seated_curl', 'lying_curl', 'hip_thrust', 'glute_kickback', 'abductor', 'standing_calf', 'seated_calf', 'back_ext', ...FREE_IDS],
      hint: 'Realleader plate-loaded and pin-loaded machines, cables, a Smith machine and dumbbells.' },
    hammer: { name: 'Hammer Strength', prefix: 'Hammer Strength', labels: HAMMER_NAMES, have: [...Object.keys(HAMMER_NAMES), ...FREE_IDS],
      hint: 'Hammer Strength plate-loaded Iso-Lateral and Select machines. Names follow the brand catalogue and can vary by year and region; untick anything your gym does not have.' },
    panatta: { name: 'Panatta', prefix: 'Panatta', labels: PANATTA_NAMES, have: [...Object.keys(PANATTA_NAMES), ...FREE_IDS],
      hint: 'Panatta plate-loaded free-weight machines. Names follow the brand catalogue and can vary by model; untick anything your gym does not have.' },
    newtech: { name: 'Newtech', prefix: 'Newtech', labels: NEWTECH_NAMES,
      have: ['chest_press', 'incline_press', 'shoulder_press', 'pec_fly', 'rear_delt', 'lateral_raise', 'lat_pulldown', 'seated_row', 'tbar_row', 'biceps_machine', 'triceps_machine', 'ab_crunch',
        'hack_squat', 'leg_press', 'belt_squat', 'leg_ext', 'seated_curl', 'lying_curl', 'hip_thrust', 'standing_calf', 'seated_calf', ...FREE_IDS],
      hint: 'Newtech Wellness plate-loaded (M-Torture) and pin-loaded machines. Ranges differ between distributors, so check the ticks against what your gym actually has.' },
    generic: { name: 'Other brand (all machine types)', prefix: '', labels: {}, have: ALL_EQUIP,
      hint: 'Any brand: every machine type is ticked. Untick what your gym does not have.' },
    free: { name: 'No machines (dumbbells, bench, cables, Smith)', prefix: '', labels: {}, have: FREE_IDS,
      hint: 'No machines: dumbbells, an adjustable bench, cables and a Smith machine only.' },
  };

  // ---------------------------------------------------------------- Exercises
  // k: c = compound, i = isolation. up = upper-chest emphasis.
  const EX = {
    incline_mach: { n: 'Incline chest press (machine)', eq: ['incline_press'], k: 'c', r: '6–10', up: 1, t: 'Handles in line with upper chest; let them travel back to a deep stretch.' },
    chest_press: { n: 'Seated chest press (machine)', eq: ['chest_press'], k: 'c', r: '6–10', t: 'Shoulder blades pinned back; full stretch every rep.' },
    smith_incline: { n: 'Smith incline press (30°)', eq: ['smith', 'bench'], k: 'c', r: '6–10', up: 1, t: 'Bar touches upper chest, no bounce.' },
    db_incline: { n: 'Incline dumbbell press (30°)', eq: ['db', 'bench'], k: 'c', r: '8–12', up: 1, t: 'Lower until you feel a full chest stretch.' },
    db_flat: { n: 'Flat dumbbell press', eq: ['db', 'bench'], k: 'c', r: '8–12', t: 'Elbows ~45° from the torso.' },
    pec_fly: { n: 'Pec fly machine', eq: ['pec_fly'], k: 'i', r: '10–15', t: 'Open wide into a deep stretch and pause 1 s.' },
    cable_fly_low: { n: 'Low-to-high cable fly', eq: ['cable'], k: 'i', r: '12–15', up: 1, t: 'Upper-chest bias; slight bend in the elbows.' },
    cable_fly: { n: 'Cable crossover (mid height)', eq: ['cable'], k: 'i', r: '12–15', t: 'Step forward so the cables stretch the chest at the start.' },
    cable_fly_high: { n: 'High-to-low cable fly', eq: ['cable'], k: 'i', r: '12–15', lo: 1, t: 'Pulleys high; bring the hands down towards your hips to bias the lower chest.' },
    back_ext_lb: { n: '45° back extension (lower back)', eq: ['back_ext'], k: 'c', r: '10–15', t: 'Let the back round a little, then extend smoothly. No jerking.' },
    bird_dog: { n: 'Bird dog', eq: [], k: 'i', r: '8–12', t: 'Reach opposite arm and leg, hold 2 s, keep the hips level.' },
    adductor_m: { n: 'Hip adductor machine', eq: ['adductor'], k: 'i', r: '10–15', t: 'Open into a comfortable deep stretch, then squeeze together.' },
    cable_add: { n: 'Cable hip adduction', eq: ['cable'], k: 'i', r: '12–15', t: 'Cuff on the inside ankle; pull the leg across your body.' },
    copenhagen: { n: 'Copenhagen plank raise (knee on bench)', eq: ['bench'], k: 'i', r: '6–12', t: 'Start with the knee on the bench; raise the hips with the top leg.' },
    sumo_goblet: { n: 'Wide-stance goblet squat', eq: ['db'], k: 'c', r: '10–15', t: 'Toes out, knees over toes, sit deep.' },
    cable_abd: { n: 'Cable hip abduction', eq: ['cable'], k: 'i', r: '12–20', t: 'Cuff on the outside ankle; lift out to the side without leaning.' },
    side_abd: { n: 'Side-lying leg raise', eq: [], k: 'i', r: '15–25', t: 'Leg slightly behind you, toes forward; slow on the way down.' },
    tib_raise: { n: 'Wall tibialis raise', eq: [], k: 'i', r: '15–25', t: 'Back to a wall, heels forward; pull the toes up high.' },
    db_tib: { n: 'Seated dumbbell tibialis raise', eq: ['db', 'bench'], k: 'i', r: '12–20', t: 'Hold a dumbbell between your feet and pull the toes up.' },
    db_wrist_curl: { n: 'Dumbbell wrist curl', eq: ['db', 'bench'], k: 'i', r: '12–20', t: 'Forearms on the bench; full range, no swinging.' },
    db_rev_wrist: { n: 'Dumbbell reverse wrist curl', eq: ['db', 'bench'], k: 'i', r: '12–20', t: 'Palms down, light weight, controlled.' },
    cable_wrist_curl: { n: 'Cable wrist curl', eq: ['cable'], k: 'i', r: '12–20', t: 'Forearms supported; let the wrists open fully.' },
    cable_hammer: { n: 'Cable rope hammer curl', eq: ['cable'], k: 'i', r: '10–15', t: 'Thumbs up, elbows still.' },
    db_rev_curl: { n: 'Dumbbell reverse curl', eq: ['db'], k: 'i', r: '10–15', t: 'Palms down, wrists straight.' },
    cable_rev_curl: { n: 'Cable reverse curl', eq: ['cable'], k: 'i', r: '10–15', t: 'Palms down, elbows by your sides.' },
    woodchop: { n: 'Cable woodchop', eq: ['cable'], k: 'i', r: '10–15', t: 'Turn from the ribs, hips mostly still.' },
    side_bend: { n: 'Dumbbell side bend', eq: ['db'], k: 'i', r: '12–20', t: 'One dumbbell only; move straight sideways, slowly.' },
    side_crunch: { n: 'Side-lying oblique crunch', eq: [], k: 'i', r: '12–20', t: 'Bring ribs towards hip; pause at the top.' },
    pallof: { n: 'Cable Pallof press', eq: ['cable'], k: 'i', r: '10–15', t: 'Press out and resist the twist.' },
    under_pd: { n: 'Close underhand-grip lat pulldown', eq: ['lat_pulldown'], k: 'c', r: '8–12', ll: 1, t: 'Keep the elbows in front and drive them down to your hips.' },
    cable_ext_rot: { n: 'Cable external rotation', eq: ['cable'], k: 'i', r: '12–20', t: 'Elbow pinned to your side at 90°; light weight, slow.' },
    db_ext_rot: { n: 'Side-lying dumbbell external rotation', eq: ['db'], k: 'i', r: '12–20', t: 'Towel under the elbow; rotate up without rolling back.' },
    db_prone_y: { n: 'Incline-bench dumbbell Y-raise', eq: ['db', 'bench'], k: 'i', r: '12–20', t: 'Chest on the bench, thumbs up; raise in a Y and pause.' },
    hack_narrow: { n: 'Narrow-stance hack squat', eq: ['hack_squat'], k: 'c', r: '8–12', oq: 3, t: 'Feet close and low on the platform; go deep with the heels down.' },
    lp_narrow: { n: 'Narrow-stance leg press', eq: ['leg_press'], k: 'c', r: '10–15', oq: 2, t: 'Feet hip-width or closer; full depth without the hips lifting.' },
    smith_narrow: { n: 'Narrow-stance Smith squat', eq: ['smith'], k: 'c', r: '8–12', oq: 1, t: 'Feet close and slightly forward; sit straight down.' },
    heel_goblet: { n: 'Heels-raised goblet squat', eq: ['db'], k: 'c', r: '10–15', td: 2, t: 'Heels on small plates; let the knees travel well forward and go deep.' },
    db_fly: { n: 'Dumbbell flye', eq: ['db', 'bench'], k: 'i', r: '10–15', t: 'Stop at a comfortable deep stretch.' },

    lat_pd: { n: 'Lat pulldown', eq: ['lat_pulldown'], k: 'c', r: '8–12', t: 'Full stretch at the top; drive elbows down to your sides.' },
    assisted_pu: { n: 'Assisted pull-up', eq: ['assisted'], k: 'c', r: '6–10', t: 'Use the least assistance that keeps you in the rep range.' },
    cable_1arm_pd: { n: 'Kneeling single-arm cable pulldown', eq: ['cable'], k: 'c', r: '10–12', ll: 1, t: 'Reach up for a long stretch, pull elbow to hip.' },
    db_row_hip: { n: 'Dumbbell row to the hip', eq: ['db', 'bench'], k: 'c', r: '8–12', ll: 1, t: 'Pull toward the hip, not the chest, to bias the lats.' },
    pullover_m: { n: 'Pullover machine', eq: ['pullover'], k: 'i', r: '10–15', t: 'Big overhead stretch; one of the best lat isolations.' },
    straight_arm: { n: 'Cable straight-arm pulldown', eq: ['cable'], k: 'i', r: '12–15', t: 'Hinge slightly forward; arms nearly straight.' },
    db_pullover: { n: 'Dumbbell pullover', eq: ['db', 'bench'], k: 'i', r: '10–15', t: 'Keep ribs down; feel the lats stretch overhead.' },

    tbar: { n: 'Chest-supported T-bar row', eq: ['tbar_row'], k: 'c', r: '8–12', t: 'Chest stays on the pad; squeeze shoulder blades together.' },
    seated_row: { n: 'Seated row (machine)', eq: ['seated_row'], k: 'c', r: '8–12', t: 'Let shoulders reach forward each rep for a full stretch.' },
    cable_row: { n: 'Seated cable row', eq: ['cable'], k: 'c', r: '10–12', t: 'Tall chest, pause at the squeeze.' },
    db_cs_row: { n: 'Chest-supported dumbbell row', eq: ['db', 'bench'], k: 'c', r: '10–12', t: 'Lie face-down on an incline bench.' },
    seated_row_wide: { n: 'Seated row, wide grip (elbows out)', eq: ['seated_row'], k: 'c', r: '10–15', t: 'Upper-back and rear-delt bias.' },
    cable_row_wide: { n: 'Wide-grip cable row', eq: ['cable'], k: 'c', r: '10–15', t: 'Elbows flare out ~60°.' },
    db_1arm_row: { n: 'One-arm dumbbell row', eq: ['db', 'bench'], k: 'c', r: '8–12', t: 'Brace on the bench; full stretch at the bottom.' },

    sh_press: { n: 'Shoulder press (machine)', eq: ['shoulder_press'], k: 'c', r: '6–10', t: 'Handles start at chin height or lower.' },
    db_sh_press: { n: 'Seated dumbbell shoulder press', eq: ['db', 'bench'], k: 'c', r: '8–12', t: 'Bench nearly upright; control the descent.' },
    smith_sh: { n: 'Smith seated shoulder press', eq: ['smith', 'bench'], k: 'c', r: '6–10', t: 'Bar to chin level.' },
    cable_front: { n: 'Cable front raise', eq: ['cable'], k: 'i', r: '12–15', t: 'Raise to eye level only.' },
    db_front: { n: 'Dumbbell front raise', eq: ['db'], k: 'i', r: '12–15', t: 'No swinging.' },

    lat_raise_m: { n: 'Lateral raise machine', eq: ['lateral_raise'], k: 'i', r: '12–20', t: 'Lead with the elbows; slow lowering.' },
    cable_lat: { n: 'Cable lateral raise (cable behind body)', eq: ['cable'], k: 'i', r: '12–20', t: 'Tension stays on at the bottom of the rep.' },
    db_lat: { n: 'Dumbbell lateral raise', eq: ['db'], k: 'i', r: '12–20', t: 'Slight forward lean; stop at shoulder height.' },
    cable_y: { n: 'Cable Y-raise', eq: ['cable'], k: 'i', r: '12–20', t: 'Cross the cables; raise in a Y shape.' },
    db_lean: { n: 'Lean-away dumbbell lateral raise', eq: ['db'], k: 'i', r: '12–20', t: 'Hold a post and lean out for more stretch.' },

    rev_pec: { n: 'Reverse pec deck', eq: ['rear_delt'], k: 'i', r: '12–20', t: 'Sweep the arms wide, not back.' },
    cable_rev: { n: 'Cable reverse fly', eq: ['cable'], k: 'i', r: '12–20', t: 'Cross the cables at shoulder height.' },
    db_rear: { n: 'Chest-supported rear-delt dumbbell fly', eq: ['db', 'bench'], k: 'i', r: '12–20', t: 'Light weight, strict form.' },
    face_pull: { n: 'Cable face pull', eq: ['cable'], k: 'i', r: '12–20', t: 'Pull to the forehead, elbows high.' },

    preacher_m: { n: 'Preacher curl machine', eq: ['biceps_machine'], k: 'i', r: '8–12', t: 'Full stretch at the bottom of each rep.' },
    incline_curl: { n: 'Incline dumbbell curl', eq: ['db', 'bench'], k: 'i', r: '10–15', t: 'Arms hang behind the body for a long-length stretch.' },
    bayesian: { n: 'Bayesian cable curl (facing away)', eq: ['cable'], k: 'i', r: '10–15', t: 'Arm behind the torso; curl forward.' },
    hammer: { n: 'Dumbbell hammer curl', eq: ['db'], k: 'i', r: '10–15', t: 'Builds the brachialis and forearms.' },
    cable_curl: { n: 'Cable curl', eq: ['cable'], k: 'i', r: '10–15', t: 'Elbows stay still.' },

    oh_cable: { n: 'Overhead cable triceps extension', eq: ['cable'], k: 'i', r: '10–15', t: 'Overhead work grew the triceps ~40% more than pushdowns in research.' },
    tri_mach: { n: 'Triceps extension machine', eq: ['triceps_machine'], k: 'i', r: '8–12', t: 'Full lockout, controlled stretch.' },
    dip_assist: { n: 'Assisted dip', eq: ['assisted'], k: 'c', r: '6–12', t: 'Upright torso for triceps; go to a comfortable depth.' },
    db_oh_ext: { n: 'Seated dumbbell overhead extension', eq: ['db', 'bench'], k: 'i', r: '10–15', t: 'One dumbbell, both hands; deep stretch.' },
    pushdown: { n: 'Cable pushdown', eq: ['cable'], k: 'i', r: '10–15', t: 'Elbows pinned to your sides.' },
    db_skull: { n: 'Dumbbell skull crusher', eq: ['db', 'bench'], k: 'i', r: '10–15', t: 'Lower behind the head for more stretch.' },

    hack: { n: 'Hack squat', eq: ['hack_squat'], k: 'c', r: '6–10', t: 'Go deep; knees travel forward over the toes.' },
    pendulum: { n: 'Pendulum squat', eq: ['pendulum'], k: 'c', r: '8–12', t: 'Very quad-focused and easy on the lower back.' },
    leg_press: { n: '45° leg press', eq: ['leg_press'], k: 'c', r: '10–15', t: 'Feet low and narrow for quads; deep without the lower back lifting.' },
    smith_squat: { n: 'Smith machine squat', eq: ['smith'], k: 'c', r: '6–10', t: 'Feet slightly forward; full depth.' },
    bss: { n: 'Dumbbell Bulgarian split squat', eq: ['db', 'bench'], k: 'c', r: '8–12', td: 1, t: 'Upright torso = quads; lean forward = glutes.' },
    goblet: { n: 'Dumbbell goblet squat', eq: ['db'], k: 'c', r: '10–15', t: 'Sit between the heels.' },
    leg_ext: { n: 'Leg extension', eq: ['leg_ext'], k: 'i', r: '10–15', td: 3, t: 'Lean back slightly to stretch the rectus femoris.' },

    seated_curl: { n: 'Seated leg curl', eq: ['seated_curl'], k: 'i', r: '8–12', t: 'Lean forward. Grew hamstrings more than lying curls in research.' },
    lying_curl: { n: 'Lying leg curl', eq: ['lying_curl'], k: 'i', r: '10–15', t: 'Hips stay down on the pad.' },
    db_rdl: { n: 'Dumbbell Romanian deadlift', eq: ['db'], k: 'c', r: '8–12', t: 'Push hips back to a deep hamstring stretch; neutral spine.' },
    smith_rdl: { n: 'Smith machine Romanian deadlift', eq: ['smith'], k: 'c', r: '8–10', t: 'Bar slides down the thighs; soft knees.' },
    back_ext_ham: { n: '45° back extension (hamstring bias)', eq: ['back_ext'], k: 'c', r: '10–15', t: 'Hinge at the hips, keep the back flat.' },

    hip_thrust_m: { n: 'Hip thrust machine', eq: ['hip_thrust'], k: 'c', r: '8–12', t: 'Chin tucked; pause 1 s at the top.' },
    smith_thrust: { n: 'Smith machine hip thrust', eq: ['smith', 'bench'], k: 'c', r: '8–12', t: 'Upper back on the bench; full lockout.' },
    db_thrust: { n: 'Dumbbell hip thrust', eq: ['db', 'bench'], k: 'c', r: '10–15', t: 'Heavy dumbbell on the hips; pause at the top.' },
    abductor: { n: 'Hip abductor (lean forward)', eq: ['abductor'], k: 'i', r: '12–20', t: 'Leaning forward hits the upper glutes.' },
    kickback_m: { n: 'Glute kickback machine', eq: ['glute_kickback'], k: 'i', r: '10–15', t: 'Drive through the heel; no lower-back arching.' },
    cable_kick: { n: 'Cable glute kickback', eq: ['cable'], k: 'i', r: '12–15', t: 'Slight forward lean; kick back and out.' },
    back_ext_glute: { n: '45° back extension (glute bias)', eq: ['back_ext'], k: 'c', r: '10–15', t: 'Toes out, round the upper back, squeeze glutes.' },

    stand_calf: { n: 'Standing calf raise', eq: ['standing_calf'], k: 'i', r: '8–15', t: 'Pause 2 s in the deepest stretch.' },
    lp_calf: { n: 'Leg press calf raise', eq: ['leg_press'], k: 'i', r: '10–15', t: 'Full stretch at the bottom.' },
    smith_calf: { n: 'Smith calf raise (toes on a plate)', eq: ['smith'], k: 'i', r: '10–15', t: 'Slow, full range.' },
    db_calf: { n: 'Single-leg dumbbell calf raise', eq: ['db'], k: 'i', r: '10–15', t: 'Stand on a step for full range.' },
    seated_calf: { n: 'Seated calf raise', eq: ['seated_calf'], k: 'i', r: '12–20', t: 'Targets the soleus.' },

    db_shrug: { n: 'Dumbbell shrug', eq: ['db'], k: 'i', r: '10–15', t: 'Shrug straight up, pause 1 s at the top; full stretch at the bottom.' },
    smith_shrug: { n: 'Smith machine shrug', eq: ['smith'], k: 'i', r: '10–15', t: 'Bar in front of the thighs; lift the shoulders to the ears, no neck roll.' },
    cable_shrug: { n: 'Cable shrug', eq: ['cable'], k: 'i', r: '12–15', t: 'Constant tension; squeeze at the top, slow lowering.' },

    super_incline_m: { n: 'Super-incline press (machine)', eq: ['super_incline'], k: 'c', r: '6–10', up: 1, t: 'Steepest incline: best for the upper chest and front delts. Keep the shoulder blades back and lower to a deep stretch.' },
    decline_m: { n: 'Decline chest press (machine)', eq: ['decline_press'], k: 'c', lo: 1, r: '8–12', t: 'Targets the lower chest; control the stretch and keep the shoulders down.' },
    high_row_m: { n: 'High row (machine)', eq: ['high_row'], k: 'c', r: '8–12', t: 'Drive the elbows down and back; reach forward for a full stretch each rep.' },
    low_row_m: { n: 'Low row (machine)', eq: ['low_row'], k: 'c', r: '8–12', t: 'Pull the elbows toward the hips and pause with the shoulder blades together.' },
    shrug_m: { n: 'Shrug machine', eq: ['shrug'], k: 'i', r: '10–15', t: 'Lift the shoulders straight up, pause 1 s, lower slowly for a full stretch.' },
    seated_dip_m: { n: 'Seated dip machine', eq: ['seated_dip'], k: 'c', r: '8–12', t: 'Stay upright to load the triceps; stop short of any shoulder discomfort.' },
    belt_squat_m: { n: 'Belt squat', eq: ['belt_squat'], k: 'c', r: '8–12', t: 'Loads the legs without loading the spine; sit deep and keep the heels down.' },
    v_squat_m: { n: 'V-squat', eq: ['v_squat'], k: 'c', r: '8–12', t: 'Feet low for quads, higher for glutes; control the descent to a deep position.' },
    kneel_curl_m: { n: 'Kneeling leg curl', eq: ['kneel_curl'], k: 'i', r: '8–12', t: 'Hips stay in the pad; full stretch at the start, squeeze at the end.' },

    ab_mach: { n: 'Ab crunch machine', eq: ['ab_crunch'], k: 'i', r: '10–15', t: 'Curl the spine; exhale hard.' },
    cable_crunch: { n: 'Cable crunch', eq: ['cable'], k: 'i', r: '10–15', t: 'Hips stay still; ribs to pelvis.' },
    knee_raise: { n: "Captain's chair leg raise", eq: ['captains_chair'], k: 'i', r: '10–15', t: 'Curl the pelvis up, no swinging.' },
    db_crunch: { n: 'Weighted crunch (dumbbell)', eq: ['db'], k: 'i', r: '12–20', t: 'Hold the dumbbell on your chest.' },
  };

  // Ranked choices per muscle: p = main movement, s = second movement.
  const LISTS = {
    chest: { p: ['incline_mach', 'chest_press', 'super_incline_m', 'decline_m', 'db_incline', 'smith_incline', 'db_flat'], s: ['pec_fly', 'cable_fly', 'cable_fly_low', 'db_fly', 'cable_fly_high'] },
    lats: { p: ['lat_pd', 'under_pd', 'high_row_m', 'assisted_pu', 'cable_1arm_pd', 'db_row_hip'], s: ['pullover_m', 'straight_arm', 'db_pullover'] },
    upperBack: { p: ['tbar', 'seated_row', 'low_row_m', 'cable_row', 'db_cs_row'], s: ['high_row_m', 'seated_row_wide', 'cable_row_wide', 'db_1arm_row'] },
    frontDelts: { p: ['sh_press', 'db_sh_press', 'smith_sh'], s: ['cable_front', 'db_front'] },
    sideDelts: { p: ['lat_raise_m', 'cable_lat', 'db_lat'], s: ['cable_y', 'db_lean', 'db_lat'] },
    rearDelts: { p: ['rev_pec', 'cable_rev', 'db_rear'], s: ['face_pull', 'db_rear'] },
    biceps: { p: ['preacher_m', 'incline_curl', 'bayesian'], s: ['hammer', 'cable_curl', 'incline_curl'] },
    triceps: { p: ['oh_cable', 'tri_mach', 'db_oh_ext', 'dip_assist', 'seated_dip_m'], s: ['pushdown', 'dip_assist', 'seated_dip_m', 'db_skull'] },
    traps: { p: ['shrug_m', 'db_shrug', 'smith_shrug', 'cable_shrug'], s: ['cable_shrug', 'db_shrug', 'smith_shrug', 'shrug_m'] },
    quads: { p: ['hack', 'pendulum', 'belt_squat_m', 'v_squat_m', 'leg_press', 'smith_squat', 'bss', 'goblet', 'hack_narrow', 'lp_narrow', 'smith_narrow'], s: ['leg_ext', 'bss', 'leg_press', 'heel_goblet'] },
    hamstrings: { p: ['seated_curl', 'kneel_curl_m', 'lying_curl', 'db_rdl'], s: ['kneel_curl_m', 'db_rdl', 'smith_rdl', 'back_ext_ham', 'lying_curl'] },
    glutes: { p: ['hip_thrust_m', 'smith_thrust', 'db_thrust', 'bss'], s: ['abductor', 'kickback_m', 'cable_kick', 'back_ext_glute'] },
    calves: { p: ['stand_calf', 'lp_calf', 'smith_calf', 'db_calf'], s: ['seated_calf', 'db_calf'] },
    abs: { p: ['ab_mach', 'cable_crunch', 'knee_raise', 'db_crunch'], s: ['knee_raise', 'cable_crunch', 'db_crunch'] },
    teresMinor: { p: ['cable_ext_rot', 'db_ext_rot'], s: ['face_pull', 'db_ext_rot', 'cable_ext_rot'] },
    rhomboids: { p: ['seated_row', 'db_cs_row', 'cable_row'], s: ['face_pull', 'db_rear', 'tbar'] },
    lowerTraps: { p: ['cable_y', 'db_prone_y'], s: ['db_prone_y', 'face_pull'] },
    teres: { p: ['cable_1arm_pd', 'pullover_m', 'db_pullover', 'db_row_hip'], s: ['straight_arm', 'lat_pd'] },
    lowerBack: { p: ['back_ext_lb', 'db_rdl', 'smith_rdl'], s: ['bird_dog', 'db_rdl'] },
    adductors: { p: ['adductor_m', 'cable_add', 'copenhagen'], s: ['sumo_goblet', 'cable_add', 'copenhagen'] },
    abductors: { p: ['abductor', 'cable_abd', 'side_abd'], s: ['cable_abd', 'side_abd'] },
    tibialis: { p: ['tib_raise', 'db_tib'], s: ['db_tib', 'tib_raise'] },
    forearms: { p: ['db_wrist_curl', 'cable_wrist_curl'], s: ['db_rev_wrist', 'db_wrist_curl', 'db_rev_curl'] },
    brachialis: { p: ['hammer', 'cable_hammer'], s: ['db_rev_curl', 'cable_rev_curl', 'cable_hammer'] },
    obliques: { p: ['woodchop', 'side_bend', 'side_crunch'], s: ['pallof', 'side_crunch', 'woodchop'] },
  };

  // Joint-friendly mode: exercises that commonly aggravate a joint (a convenience filter, not medical advice).
  const JOINTS = [['knee', 'Knees'], ['shoulder', 'Shoulders'], ['back', 'Lower back'], ['elbow', 'Elbows']];
  const JOINT_NAME = Object.fromEntries(JOINTS);
  const JOINT_TAGS = {
    knee: ['hack', 'smith_squat', 'bss', 'goblet', 'belt_squat_m', 'v_squat_m', 'hack_narrow', 'smith_narrow', 'heel_goblet', 'sumo_goblet', 'copenhagen'],
    shoulder: ['sh_press', 'db_sh_press', 'smith_sh', 'dip_assist', 'seated_dip_m', 'db_pullover', 'pullover_m', 'oh_cable', 'db_oh_ext', 'cable_y', 'db_fly'],
    back: ['db_rdl', 'smith_rdl', 'back_ext_ham', 'back_ext_glute', 'back_ext_lb', 'side_bend'],
    elbow: ['db_skull', 'db_oh_ext', 'oh_cable', 'dip_assist', 'seated_dip_m'],
  };
  Object.entries(JOINT_TAGS).forEach(([t, ids]) => ids.forEach(id => { (EX[id].j = EX[id].j || []).push(t); }));
  // Injury-aware mode is stricter than joint-friendly: everything that clearly loads the area is removed while it recovers.
  const INJURY_AREAS = [['shoulder', 'Shoulder'], ['elbow', 'Elbow'], ['wrist', 'Wrist'], ['knee', 'Knee'], ['hip', 'Hip'], ['back', 'Lower back'], ['neck', 'Neck']];
  const INJURY_NAME = Object.fromEntries(INJURY_AREAS);
  const INJURY_TAGS = {
    shoulder: ['incline_mach', 'chest_press', 'smith_incline', 'db_incline', 'db_flat', 'super_incline_m', 'decline_m', 'pec_fly', 'cable_fly_low', 'cable_fly', 'cable_fly_high', 'db_fly', 'sh_press', 'db_sh_press', 'smith_sh', 'cable_front', 'db_front', 'lat_raise_m', 'cable_lat', 'db_lat', 'db_lean', 'cable_y', 'dip_assist', 'seated_dip_m', 'oh_cable', 'db_oh_ext', 'db_pullover', 'pullover_m', 'straight_arm'],
    elbow: ['preacher_m', 'incline_curl', 'bayesian', 'hammer', 'cable_curl', 'oh_cable', 'tri_mach', 'pushdown', 'db_skull', 'db_oh_ext', 'dip_assist', 'seated_dip_m'],
    wrist: ['preacher_m', 'incline_curl', 'bayesian', 'hammer', 'cable_curl', 'db_skull', 'db_flat', 'db_incline', 'db_sh_press', 'db_fly', 'db_front', 'db_shrug', 'smith_shrug', 'db_rdl', 'smith_rdl', 'db_1arm_row', 'db_row_hip', 'db_cs_row'],
    knee: ['hack', 'pendulum', 'leg_press', 'smith_squat', 'bss', 'goblet', 'leg_ext', 'belt_squat_m', 'v_squat_m', 'lp_calf'],
    hip: ['leg_press', 'hack', 'pendulum', 'smith_squat', 'bss', 'goblet', 'belt_squat_m', 'v_squat_m', 'hip_thrust_m', 'smith_thrust', 'db_thrust', 'abductor', 'kickback_m', 'cable_kick', 'db_rdl', 'smith_rdl', 'back_ext_ham', 'back_ext_glute'],
    back: ['db_rdl', 'smith_rdl', 'back_ext_ham', 'back_ext_glute', 'db_row_hip', 'db_1arm_row', 'smith_squat', 'goblet', 'bss', 'db_shrug', 'smith_shrug', 'stand_calf', 'smith_calf', 'db_calf'],
    neck: ['db_shrug', 'smith_shrug', 'cable_shrug', 'shrug_m', 'sh_press', 'smith_sh', 'db_sh_press', 'db_crunch'],
  };
  const MORE_INJURY = {
    shoulder: ['woodchop', 'pallof', 'copenhagen', 'cable_ext_rot', 'db_ext_rot', 'db_prone_y'], elbow: ['cable_hammer', 'db_rev_curl', 'cable_rev_curl'],
    wrist: ['cable_hammer', 'db_rev_curl', 'cable_rev_curl', 'db_wrist_curl', 'db_rev_wrist', 'cable_wrist_curl'],
    knee: ['sumo_goblet', 'copenhagen'], hip: ['adductor_m', 'cable_add', 'copenhagen', 'sumo_goblet', 'cable_abd', 'side_abd', 'back_ext_lb'],
    back: ['back_ext_lb', 'sumo_goblet', 'woodchop', 'side_bend'], neck: [],
  };
  MORE_INJURY.knee.push('hack_narrow', 'lp_narrow', 'smith_narrow', 'heel_goblet');
  MORE_INJURY.hip.push('hack_narrow', 'lp_narrow', 'smith_narrow', 'heel_goblet');
  MORE_INJURY.back.push('smith_narrow', 'heel_goblet');
  Object.entries(MORE_INJURY).forEach(([t, ids]) => INJURY_TAGS[t].push(...ids));
  Object.entries(INJURY_TAGS).forEach(([t, ids]) => ids.forEach(id => { if (EX[id]) (EX[id].ij = EX[id].ij || []).push(t); }));

  // Optional intensity techniques: a harder last set on a few isolation exercises.
  const TECHS = [['drop', 'Drop sets'], ['myo', 'Myo-reps'], ['partial', 'Lengthened partials']];
  const TECH_TAG = { drop: 'Drop set', myo: 'Myo-reps', partial: 'Partials' };
  const TECH_TEXT = {
    drop: 'Last set: go to about 1 rep from failure, cut the weight by about 20–25%, and keep going to near failure. Repeat once more if you can.',
    myo: 'Last set: one set of 12–20 reps close to failure, then 3–5 mini-sets of 3–5 reps with about 15 s rest. Stop when you cannot reach 3 reps.',
    partial: 'Last set: after your last full rep, keep going with partial reps in the stretched (bottom) half of the range for 5–8 more reps.',
  };

  // ---------------------------------------------------------------- Muscles & volume
  const MUSCLES = [
    ['chest', 'Chest'], ['lats', 'Lats (width)'], ['upperBack', 'Upper back'], ['traps', 'Traps'], ['quads', 'Quads'],
    ['hamstrings', 'Hamstrings'], ['glutes', 'Glutes'], ['frontDelts', 'Front delts'], ['sideDelts', 'Side delts'],
    ['rearDelts', 'Rear delts'], ['triceps', 'Triceps'], ['biceps', 'Biceps'], ['calves', 'Calves'], ['abs', 'Abs'],
    ['teres', 'Teres major'], ['lowerBack', 'Lower back'], ['adductors', 'Inner thighs'], ['abductors', 'Outer hips'], ['tibialis', 'Shins'],
    ['forearms', 'Forearms'], ['brachialis', 'Brachialis'], ['obliques', 'Obliques'],
    ['teresMinor', 'Teres minor'], ['rhomboids', 'Rhomboids'], ['lowerTraps', 'Lower traps'],
  ];
  const MUSCLE_LABEL = Object.fromEntries(MUSCLES);
  const ORDER = Object.fromEntries(MUSCLES.map((m, i) => [m[0], i]));
  // Weak points are picked by body part. Upper and lower chest are both the chest muscle with a different exercise bias.
  const WEAK_GROUPS = [
    ['Chest', ['upperChest', 'chest', 'lowerChest']],
    ['Delts', ['frontDelts', 'sideDelts', 'rearDelts']],
    ['Back', ['lats', 'lowerLats', 'teres', 'teresMinor', 'upperBack', 'rhomboids', 'traps', 'lowerTraps', 'lowerBack']],
    ['Legs', ['quads', 'outerQuad', 'tearDrop', 'hamstrings', 'glutes', 'adductors', 'abductors', 'calves', 'tibialis']],
    ['Arms & abs', ['biceps', 'brachialis', 'triceps', 'forearms', 'abs', 'obliques']],
  ];
  const CHEST_PARTS = { upperChest: 'Upper chest', chest: 'Overall chest', lowerChest: 'Lower chest' };
  const PART_LABEL = { ...CHEST_PARTS, lowerLats: 'Lower lats', outerQuad: 'Outer quad (side sweep)', tearDrop: 'Tear drop (inner quad)' };
  const PART_OF = { lowerLats: 'lats', outerQuad: 'quads', tearDrop: 'quads' };
  const PART_TIPS = {
    tearDrop: 'Best moves: leg extension, heels-raised goblet squat, Bulgarian split squat. Go as deep as your knees allow without pain, pause in the bottom, and lock out each leg extension under control. No exercise isolates the tear drop, so it grows as the whole quad grows.',
    outerQuad: 'Best moves: narrow-stance hack squat, leg press and Smith squat. Keep the feet close, go deep, and add weight or reps each week. Stance only shifts the emphasis a little: full range and hard sets matter most.',
  };
  const weakLabel = w => PART_LABEL[w] || MUSCLE_LABEL[w];
  const weakMuscle = w => CHEST_PARTS[w] ? 'chest' : PART_OF[w] || w;

  // Direct hard sets per week by experience [beginner, intermediate, advanced]
  const BASE_SETS = {
    chest: [10, 12, 14], lats: [8, 10, 12], upperBack: [8, 10, 12], quads: [10, 12, 14], hamstrings: [8, 10, 12],
    glutes: [4, 6, 8], frontDelts: [0, 0, 0], traps: [0, 0, 0], sideDelts: [8, 10, 14], rearDelts: [4, 6, 8], triceps: [6, 8, 10],
    biceps: [6, 8, 10], calves: [6, 8, 10], abs: [4, 6, 6],
    teresMinor: [0, 0, 0], rhomboids: [0, 0, 0], lowerTraps: [0, 0, 0], teres: [0, 0, 0], lowerBack: [0, 0, 0], adductors: [0, 0, 0], abductors: [0, 0, 0], tibialis: [0, 0, 0], forearms: [0, 0, 0], brachialis: [0, 0, 0], obliques: [0, 0, 0],
  };
  // muscles with no base volume (they get indirect work) start at this many direct sets when picked as a priority
  const WEAK_FLOOR = { frontDelts: [6, 8, 10], traps: [6, 8, 10], teres: [4, 6, 8], lowerBack: [4, 4, 6], adductors: [4, 6, 8], abductors: [4, 6, 8],
    tibialis: [4, 6, 6], teresMinor: [4, 4, 6], rhomboids: [4, 6, 8], lowerTraps: [4, 4, 6], forearms: [4, 6, 8], brachialis: [4, 6, 8], obliques: [4, 6, 6] };
  // the newer muscles are trained on the same days as their neighbour
  const PARENT = { teresMinor: 'rearDelts', rhomboids: 'upperBack', lowerTraps: 'upperBack', teres: 'lats', lowerBack: 'upperBack', adductors: 'quads', abductors: 'glutes', tibialis: 'calves', forearms: 'biceps', brachialis: 'biceps', obliques: 'abs' };
  const FULL_BONUS_UP_TO = 6; // more priorities than this share the same total of extra sets, so the week stays recoverable
  const WEAK_BONUS = [4, 6, 6];
  const EXP_IDX = { beg: 0, int: 1, adv: 2 };

  // Daily steps -> multiplier on resting burn for daily living and walking (lifting and cardio are added separately).
  // About 1.2 is a desk day; each extra 1,000 steps adds roughly 0.4 kcal per kg. Numbers in between are interpolated.
  const STEP_ANCHORS = [[1000, 1.15], [2500, 1.20], [4000, 1.25], [6500, 1.32], [10000, 1.40], [14000, 1.52], [20000, 1.68], [30000, 1.85]];
  const OLD_ACTIVITY_STEPS = { '1.35': 4000, '1.45': 6500, '1.55': 10000, '1.7': 14000 };
  function stepFactor(steps) {
    const A = STEP_ANCHORS;
    if (steps <= A[0][0]) return A[0][1];
    for (let i = 1; i < A.length; i++) {
      if (steps <= A[i][0]) { const [x0, y0] = A[i - 1], [x1, y1] = A[i]; return y0 + (y1 - y0) * (steps - x0) / (x1 - x0); }
    }
    return A[A.length - 1][1];
  }

  // Macro styles: protein multiplier, and how fat and carbs are set once protein is fixed.
  const MACRO_STYLES = {
    bal: { n: 'Balanced', prot: 1, d: 'Moderate fat, carbs fill the rest. A good default for most lifters.' },
    hp: { n: 'High protein', prot: 1.2, d: 'About 20% more protein than the default, with carbs lowered to match. Helps with hunger on a cut; muscle gain levels off above roughly 2.2 g per kg of body weight.' },
    hc: { n: 'High carb', prot: 1, d: 'Fat kept low and carbs high. Suits heavy volume, long sessions or a lot of daily activity.' },
    lc: { n: 'Low carb', prot: 1.1, d: 'Carbs about 1.5 g per kg, the extra calories go to fat. Fine if you prefer eating this way; hard sessions can feel flatter.' },
    keto: { n: 'Keto', prot: 1.1, d: 'Carbs fixed at 30 g. Not ideal for high-volume lifting; read the note in the results.' },
  };

  const UP = ['chest', 'lats', 'upperBack', 'traps', 'frontDelts', 'sideDelts', 'rearDelts', 'biceps', 'triceps'];
  const LOW = ['quads', 'hamstrings', 'glutes', 'calves', 'abs'];
  const PUSH = ['chest', 'frontDelts', 'sideDelts', 'triceps'];
  const PULL = ['lats', 'upperBack', 'traps', 'rearDelts', 'biceps'];
  const FULL = [...UP, ...LOW];
  const SPLITS = {
    2: { name: 'Full body ×2', why: 'Every muscle 2× per week in two longer sessions.',
      days: [['Full body A', 'Mon', FULL], ['Full body B', 'Thu', FULL]] },
    3: { name: 'Full body ×3', why: 'Every muscle 3× per week — ideal when you can only train three days.',
      days: [['Full body A', 'Mon', FULL], ['Full body B', 'Wed', FULL], ['Full body C', 'Fri', FULL]] },
    4: { name: 'Upper / Lower', why: 'Every muscle 2× per week with short, focused sessions.',
      days: [['Upper A', 'Mon', UP], ['Lower A', 'Tue', LOW], ['Upper B', 'Thu', UP], ['Lower B', 'Fri', LOW]] },
    5: { name: 'Upper / Lower / Push / Pull / Legs', why: 'Every muscle 2× per week with more room for extra weak-point volume.',
      days: [['Upper', 'Mon', UP], ['Lower', 'Tue', LOW], ['Push', 'Thu', PUSH], ['Pull', 'Fri', PULL], ['Legs', 'Sat', LOW]] },
    6: { name: 'Push / Pull / Legs ×2', why: 'Every muscle 2× per week; highest volume capacity for advanced lifters.',
      days: [['Push A', 'Mon', PUSH], ['Pull A', 'Tue', [...PULL, 'abs']], ['Legs A', 'Wed', LOW], ['Push B', 'Thu', PUSH], ['Pull B', 'Fri', [...PULL, 'abs']], ['Legs B', 'Sat', LOW]] },
  };

  // Torso / Limbs: torso days = chest, back, shoulders and abs; limb days = legs and arms.
  const TORSO = ['chest', 'lats', 'upperBack', 'traps', 'frontDelts', 'sideDelts', 'rearDelts', 'abs'];
  const LIMBS = ['quads', 'hamstrings', 'glutes', 'calves', 'biceps', 'triceps'];
  const TORSO_LIMBS = {
    3: { name: 'Torso / Limbs / Full body', why: 'Torso and limbs twice a week each: one dedicated day of each plus a full-body day.',
      days: [['Torso', 'Mon', TORSO], ['Limbs', 'Wed', LIMBS], ['Full body', 'Fri', FULL]] },
    4: { name: 'Torso / Limbs ×2', why: 'Every muscle 2× per week: torso days for chest, back and shoulders, limb days for legs and arms.',
      days: [['Torso A', 'Mon', TORSO], ['Limbs A', 'Tue', LIMBS], ['Torso B', 'Thu', TORSO], ['Limbs B', 'Fri', LIMBS]] },
    5: { name: 'Torso ×3 / Limbs ×2', why: 'Torso 3× and limbs 2× per week; the extra torso day gives chest, back and shoulders more room.',
      days: [['Torso A', 'Mon', TORSO], ['Limbs A', 'Tue', LIMBS], ['Torso B', 'Wed', TORSO], ['Limbs B', 'Fri', LIMBS], ['Torso C', 'Sat', TORSO]] },
    6: { name: 'Torso / Limbs ×3', why: 'Every muscle 3× per week with torso and limb days alternating: the highest frequency, so it needs good recovery.',
      days: [['Torso A', 'Mon', TORSO], ['Limbs A', 'Tue', LIMBS], ['Torso B', 'Wed', TORSO], ['Limbs B', 'Thu', LIMBS], ['Torso C', 'Fri', TORSO], ['Limbs C', 'Sat', LIMBS]] },
  };
  // Split styles the lifter can choose. 'auto' is the recommended split for the number of lifting days.
  const SPLIT_STYLES = {
    auto: { name: 'Recommended for my days', desc: 'The split that suits your number of lifting days.', plans: null },
    torso: { name: 'Torso / Limbs', desc: 'Torso days train chest, back, shoulders and abs; limb days train legs and arms. Works with 3 to 6 lifting days.', plans: TORSO_LIMBS },
    spec: { name: 'Specialization', desc: 'Your recommended split plus one or two extra days that only train your priority muscles. Needs 3 to 6 lifting days and at least one priority muscle.', plans: null, build: specSplit },
  };
  const SPEC_EXTRA = [3, 4, 4]; // extra weekly sets a priority muscle gets from its own specialization day
  function specSplit(p) {
    const prio = [...new Set((p.weak || []).map(weakMuscle))].sort((x, y) => ORDER[x] - ORDER[y]);
    if (!prio.length || p.days < 3 || p.days > 6) return null;
    const k = p.days === 6 && prio.length >= 2 ? 2 : 1; // two specialization days only when there are priorities to share between them
    const base = SPLITS[p.days - k];
    const lists = k === 1 ? [prio] : [prio.filter((_, i) => i % 2 === 0), prio.filter((_, i) => i % 2 === 1)];
    return { name: `${base.name} + specialization`, specDays: k,
      why: k === 1 ? 'Your usual split plus one extra day that only trains your priority muscles, so they get more weekly sets and more frequency.'
        : 'Your usual split plus two extra days that only train your priority muscles, so they get more weekly sets and more frequency.',
      days: [...base.days, ...lists.map((l, i) => [k === 1 ? 'Specialization' : `Specialization ${'AB'[i]}`, 'Sat', l])] };
  }

  const TABS = ['nutrition', 'training', 'log', 'today', 'progress'];
  const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DEFAULT_DAYS = { 2: ['Mon', 'Thu'], 3: ['Mon', 'Wed', 'Fri'], 4: ['Mon', 'Tue', 'Thu', 'Fri'], 5: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'], 6: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };

  // ---------------------------------------------------------------- Cardio
  // Treadmill uses the ACSM walking/running equations (speed + incline); other machines use Compendium METs.
  const CARDIO_TYPES = {
    treadmill: { n: 'Treadmill', tread: true },
    bike: { n: 'Stationary bike', met: [4.0, 6.8, 8.8] },
    elliptical: { n: 'Elliptical', met: [4.6, 5.5, 7.0] },
    stair: { n: 'Stair climber', met: [6.5, 8.8, 10.5] },
    rower: { n: 'Rowing machine', met: [4.8, 7.0, 8.5] },
  };
  const LEVELS = ['Easy', 'Moderate', 'Hard'];
  const KMH_PER_MPH = 1.609344;

  function cardioInfo(c, kg) {
    const t = CARDIO_TYPES[c.type] || CARDIO_TYPES.treadmill;
    let met, name;
    if (t.tread) {
      const S = c.speedKmh * 1000 / 60, G = (c.incline || 0) / 100; // metres per minute, grade
      const run = c.speedKmh > 6.5;
      const vo2 = run ? 0.2 * S + 0.9 * S * G + 3.5 : 0.1 * S + 1.8 * S * G + 3.5;
      met = vo2 / 3.5;
      name = run ? 'Treadmill run' : (c.incline >= 3 ? 'Incline walk' : 'Treadmill walk');
    } else {
      met = t.met[c.level ?? 1];
      name = `${t.n} (${LEVELS[c.level ?? 1].toLowerCase()})`;
    }
    const kcal = Math.max(0, (met - 1) * 3.5 * kg / 200 * c.min); // calories above resting
    return { met, kcal, name, vigorous: met >= 6 };
  }

  // ---------------------------------------------------------------- Languages
  // The page is written in English. Another language is a dictionary of exact phrases plus patterns for sentences
  // that contain numbers or names; the screen text is translated after it is drawn, and anything without a
  // translation (exercise names and coaching tips, equipment names) stays in English.
  // ---------------------------------------------------------------- Vietnamese
  const wkVi = s => s.replace(/ \/ week/g, ' / tuần');
  const SESS_VI = { Torso: 'Thân mình', Limbs: 'Tay chân', 'Full body': 'Toàn thân', Upper: 'Thân trên', Lower: 'Thân dưới', Push: 'Đẩy', Pull: 'Kéo', Legs: 'Chân' };
  const DAY_VI = { Mon: 'T2', Tue: 'T3', Wed: 'T4', Thu: 'T5', Fri: 'T6', Sat: 'T7', Sun: 'CN' };
  const VI = {
    exact: {
      'Calories, macros and a weak-point training plan built around our gym\'s machines.': 'Calo, macro và giáo án tập trung vào điểm yếu, xây dựng theo máy móc của phòng tập.',
      'Copy share link': 'Sao chép liên kết chia sẻ', 'Export': 'Xuất', 'Start': 'Bắt đầu', 'or press Enter': 'hoặc nhấn Enter', 'Calories & macros': 'Calo & macro', 'Training plan': 'Giáo án tập luyện', 'Progress': 'Tiến độ', 'Targets that match your goal': 'Mục tiêu phù hợp với mục tiêu của bạn', 'Built around your weak points': 'Xây quanh điểm yếu của bạn', 'Weigh-ins that adjust your plan': 'Cân nặng giúp điều chỉnh kế hoạch', 'Plan every plate.': 'Lên kế hoạch từng bữa ăn.', 'Train every weak point.': 'Tập từng điểm yếu.', "Calories, macros and a training plan built around your gym's machines.": 'Calo, macro và giáo án xây quanh máy tập của phòng gym bạn.', 'Sign in': 'Đăng nhập', 'Account': 'Tài khoản', 'Create account': 'Tạo tài khoản', 'Sign out': 'Đăng xuất', 'Sync now': 'Đồng bộ ngay', 'Sign in to save your lifters online and open them on any device.': 'Đăng nhập để lưu hồ sơ trực tuyến và mở trên mọi thiết bị.', 'Import': 'Nhập', 'Download this lifter and weigh-ins as a file': 'Tải hồ sơ và cân nặng về dưới dạng tệp', 'Load a lifter file exported earlier': 'Nạp tệp hồ sơ đã xuất trước đó', 'Print plan': 'In giáo án', 'Language': 'Ngôn ngữ',
      'Theme: Auto': 'Giao diện: Tự động', 'Theme: Light': 'Giao diện: Sáng', 'Theme: Dark': 'Giao diện: Tối',
      // lifter
      'Lifter': 'Người tập', 'Saved lifters': 'Người tập đã lưu', 'Saved lifters…': 'Người tập đã lưu…', 'Save': 'Lưu', 'Delete': 'Xóa', 'Remove': 'Xóa',
      'Name': 'Tên', 'e.g. Alex': 'ví dụ: Alex', 'Sex': 'Giới tính', 'Male': 'Nam', 'Female': 'Nữ', 'Age': 'Tuổi', 'Units': 'Đơn vị',
      'Height (cm)': 'Chiều cao (cm)', 'Height (ft, in)': 'Chiều cao (ft, in)', 'Body weight (kg)': 'Cân nặng (kg)', 'Body weight (lb)': 'Cân nặng (lb)',
      'Body fat %': 'Tỉ lệ mỡ cơ thể %', 'optional': 'không bắt buộc', 'e.g. 16': 'ví dụ: 16', 'e.g. 12': 'ví dụ: 12',
      // training
      'Training': 'Tập luyện', 'Training experience': 'Kinh nghiệm tập',
      'Beginner — under 1 year of consistent lifting': 'Người mới — dưới 1 năm tập đều đặn',
      'Intermediate — 1 to 3 years': 'Trung bình — 1 đến 3 năm',
      'Advanced — 3+ years, close to your potential': 'Nâng cao — trên 3 năm, gần chạm tiềm năng',
      'Training style': 'Phong cách tập',
      'Standard — 2–4 sets per exercise, effort builds over the block': 'Tiêu chuẩn — 2–4 set mỗi bài, cường độ tăng dần theo chu kỳ',
      'Science-based — 2 all-out sets per exercise, more variety': 'Theo khoa học — 2 set hết sức mỗi bài, nhiều bài đa dạng hơn',
      'Lifting days': 'Ngày tập tạ', 'tap to switch on/off ·': 'chạm để bật/tắt ·',
      'Session length': 'Thời lượng buổi tập', 'Morning session': 'Buổi sáng', 'Evening session': 'Buổi tối', 'No limit': 'Không giới hạn',
      'Train twice a day?': 'Tập hai buổi mỗi ngày?', 'No — one session per day': 'Không — mỗi ngày một buổi',
      'Yes — split each day\'s volume into morning + evening': 'Có — chia khối lượng mỗi ngày thành buổi sáng + buổi tối',
      'Yes — short evening session for delts, arms, calves & abs': 'Có — buổi tối ngắn cho vai, tay, bắp chân & bụng',
      'Daily steps outside the gym': 'Số bước chân mỗi ngày (ngoài phòng tập)', 'Quick pick': 'Chọn nhanh', 'Quick pick…': 'Chọn nhanh…',
      '2,500 · mostly sitting': '2,500 · chủ yếu ngồi', '4,000 · desk job': '4,000 · làm văn phòng', '6,500 · light': '6,500 · nhẹ',
      '8,000 · average': '8,000 · trung bình', '10,000 · active': '10,000 · năng động', '12,500 · very active': '12,500 · rất năng động',
      '15,000 · on your feet all day': '15,000 · đứng/đi cả ngày', '20,000 · labour job': '20,000 · lao động chân tay',
      'Weak points to bring up': 'Nhóm cơ cần cải thiện', 'pick any': 'chọn tùy ý', 'Delts': 'Vai', 'Teres major': 'Cơ tròn lớn', 'Teres minor': 'Cơ tròn bé', 'Rhomboids': 'Cơ trám', 'Lower traps': 'Cầu vai dưới', 'Lower lats': 'Xô dưới', 'Outer quad (side sweep)': 'Đùi ngoài', 'Tear drop (inner quad)': 'Cơ giọt nước (đùi trong phía trước)', 'Best moves: leg extension, heels-raised goblet squat, Bulgarian split squat. Go as deep as your knees allow without pain, pause in the bottom, and lock out each leg extension under control. No exercise isolates the tear drop, so it grows as the whole quad grows.': 'Bài nên tập: duỗi đùi, goblet squat kê gót, Bulgarian split squat. Xuống sâu nhất mà gối không đau, dừng ở đáy và duỗi thẳng chân có kiểm soát. Không bài nào tách riêng được cơ giọt nước, nó to lên cùng cả đùi trước.', 'Best moves: narrow-stance hack squat, leg press and Smith squat. Keep the feet close, go deep, and add weight or reps each week. Stance only shifts the emphasis a little: full range and hard sets matter most.': 'Bài nên tập: hack squat, đạp đùi và Smith squat với chân đứng hẹp. Xuống sâu và tăng tạ hoặc số rep mỗi tuần. Tư thế chân chỉ đổi trọng tâm một chút: biên độ đầy đủ và set nặng quan trọng nhất.', 'Inner thighs': 'Đùi trong', 'Outer hips': 'Hông ngoài', 'Shins': 'Cơ chày trước', 'Forearms': 'Cẳng tay', 'Brachialis': 'Cơ cánh tay', 'Obliques': 'Cơ liên sườn', 'Hip adductor': 'Máy khép hông', 'Back': 'Lưng', 'Legs': 'Chân', 'Arms & abs': 'Tay & bụng', 'Overall chest': 'Ngực tổng thể', 'Lower chest': 'Ngực dưới',
      'Joint-friendly mode': 'Chế độ thân thiện với khớp', 'skip exercises that bother…': 'bỏ các bài gây khó chịu cho…',
      'Knees': 'Đầu gối', 'Shoulders': 'Vai', 'Lower back': 'Lưng dưới', 'Elbows': 'Khuỷu tay',
      // muscles
      'Chest': 'Ngực', 'Upper chest': 'Ngực trên', 'Lats (width)': 'Xô (độ rộng lưng)', 'Upper back': 'Lưng trên', 'Traps': 'Cầu vai',
      'Quads': 'Đùi trước', 'Hamstrings': 'Đùi sau', 'Glutes': 'Mông', 'Front delts': 'Vai trước', 'Side delts': 'Vai giữa', 'Rear delts': 'Vai sau',
      'Triceps': 'Tay sau', 'Biceps': 'Tay trước', 'Calves': 'Bắp chân', 'Abs': 'Bụng',
      // cardio
      'Cardio': 'Cardio', 'Add session': 'Thêm buổi', 'Day': 'Ngày', 'Machine': 'Máy', 'Minutes': 'Số phút', 'Intensity': 'Cường độ', 'Incline (%)': 'Độ dốc (%)',
      'No cardio yet. Add a session, choose the day and machine, and set speed and incline for the treadmill. The calories are added to your daily target.': 'Chưa có cardio. Hãy thêm một buổi, chọn ngày và máy, rồi đặt tốc độ và độ dốc cho máy chạy bộ. Calo tiêu hao được cộng vào mục tiêu hằng ngày.',
      'Easy': 'Nhẹ', 'Moderate': 'Vừa', 'Hard': 'Nặng',
      'Treadmill': 'Máy chạy bộ', 'Stationary bike': 'Xe đạp tập', 'Elliptical': 'Máy elliptical', 'Stair climber': 'Máy leo cầu thang', 'Rowing machine': 'Máy chèo thuyền',
      'Incline walk': 'Đi bộ lên dốc', 'Treadmill walk': 'Đi bộ trên máy', 'Treadmill run': 'Chạy trên máy',
      // goal
      'Goal': 'Mục tiêu', 'Cut speed': 'Tốc độ giảm mỡ',
      'Gentle — 0.5% of body weight/week': 'Nhẹ — 0.5% cân nặng/tuần', 'Standard — 0.75%/week': 'Tiêu chuẩn — 0.75%/tuần', 'Fast — 1%/week': 'Nhanh — 1%/tuần',
      'Aggressive — 1.25%/week (4–6 weeks at a time)': 'Quyết liệt — 1.25%/tuần (mỗi đợt 4–6 tuần)', 'Target body fat %': 'Tỉ lệ mỡ mục tiêu %',
      'Lose fat while keeping muscle: moderate deficit, high protein, heavy training.': 'Giảm mỡ mà vẫn giữ cơ: thâm hụt vừa phải, nhiều đạm, tập nặng.',
      'Build muscle slowly with almost no fat gain — good for most intermediates.': 'Tăng cơ từ từ, gần như không tăng mỡ — phù hợp với đa số người tập trung bình.',
      'Maximise muscle gain with a controlled surplus. Best when you start reasonably lean.': 'Tăng cơ tối đa với mức dư calo có kiểm soát. Tốt nhất khi bạn bắt đầu ở mức khá gọn.',
      'Macro style': 'Kiểu macro', 'Balanced': 'Cân bằng', 'High protein': 'Nhiều đạm', 'High carb': 'Nhiều carb', 'Low carb': 'Ít carb', 'Keto': 'Keto',
      'Moderate fat, carbs fill the rest. A good default for most lifters.': 'Chất béo vừa phải, phần còn lại là carb. Mặc định phù hợp với đa số người tập.',
      'About 20% more protein than the default, with carbs lowered to match. Helps with hunger on a cut; muscle gain levels off above roughly 2.2 g per kg of body weight.': 'Nhiều đạm hơn mặc định khoảng 20%, carb giảm tương ứng. Giúp đỡ đói khi giảm mỡ; lợi ích tăng cơ chững lại trên khoảng 2.2 g mỗi kg cân nặng.',
      'Fat kept low and carbs high. Suits heavy volume, long sessions or a lot of daily activity.': 'Chất béo thấp, carb cao. Phù hợp khi tập khối lượng lớn, buổi tập dài hoặc vận động nhiều trong ngày.',
      'Carbs about 1.5 g per kg, the extra calories go to fat. Fine if you prefer eating this way; hard sessions can feel flatter.': 'Carb khoảng 1.5 g mỗi kg, phần calo còn lại dồn vào chất béo. Ổn nếu bạn thích ăn kiểu này; buổi tập nặng có thể kém hứng.',
      'Carbs fixed at 30 g. Not ideal for high-volume lifting; read the note in the results.': 'Carb cố định 30 g. Không lý tưởng cho tập khối lượng lớn; xem ghi chú trong phần kết quả.',
      'Calories by day type': 'Calo theo loại ngày', 'Same every day': 'Như nhau mỗi ngày', 'Higher on lifting days, lower on rest days': 'Cao hơn ngày tập tạ, thấp hơn ngày nghỉ',
      'Equipment': 'Thiết bị', 'Untick anything your gym doesn\'t have. The plan only uses ticked equipment.': 'Bỏ chọn những thứ phòng tập của bạn không có. Giáo án chỉ dùng thiết bị đã chọn.',
      'Realleader machines — upper body': 'Máy Realleader — thân trên', 'Realleader machines — lower body': 'Máy Realleader — thân dưới', 'Cables and free weights': 'Cáp và tạ tự do',
      'Gym / machine brand': 'Phòng tập / hãng máy', 'Other brand (all machine types)': 'Hãng khác (tất cả loại máy)', 'No machines (dumbbells, bench, cables, Smith)': 'Không có máy (tạ đơn, ghế, cáp, Smith)',
      'Machines — upper body': 'Máy — thân trên', 'Machines — lower body': 'Máy — thân dưới',
      'Realleader plate-loaded and pin-loaded machines, cables, a Smith machine and dumbbells.': 'Máy gắn đĩa và máy chọn tạ Realleader, cáp, máy Smith và tạ đơn.',
      'Hammer Strength plate-loaded Iso-Lateral and Select machines. Names follow the brand catalogue and can vary by year and region; untick anything your gym does not have.': 'Máy gắn đĩa Iso-Lateral và máy Select của Hammer Strength. Tên máy theo danh mục của hãng và có thể khác nhau tùy năm và khu vực; hãy bỏ chọn những máy phòng tập của bạn không có.',
      'Panatta plate-loaded free-weight machines. Names follow the brand catalogue and can vary by model; untick anything your gym does not have.': 'Máy free-weight gắn đĩa của Panatta. Tên máy theo danh mục của hãng và có thể khác nhau tùy mẫu; hãy bỏ chọn những máy phòng tập của bạn không có.',
      'Newtech Wellness plate-loaded (M-Torture) and pin-loaded machines. Ranges differ between distributors, so check the ticks against what your gym actually has.': 'Máy gắn đĩa (M-Torture) và máy chọn tạ của Newtech Wellness. Dòng máy khác nhau giữa các nhà phân phối, nên hãy đối chiếu các ô đã chọn với những gì phòng tập của bạn thật sự có.',
      'Any brand: every machine type is ticked. Untick what your gym does not have.': 'Hãng bất kỳ: mọi loại máy đều được chọn sẵn. Hãy bỏ chọn những máy phòng tập của bạn không có.',
      'No machines: dumbbells, an adjustable bench, cables and a Smith machine only.': 'Không có máy: chỉ tạ đơn, ghế chỉnh góc, cáp và máy Smith.',
      'Training split': 'Kiểu chia buổi tập', 'Recommended for my days': 'Đề xuất theo số ngày của tôi', 'Torso / Limbs': 'Thân mình / Tay chân',
      'Torso / Limbs — chest, back, shoulders and abs one day; legs and arms the next': 'Thân mình / Tay chân — ngực, lưng, vai và bụng một ngày; chân và tay ngày kế tiếp',
      'The split that suits your number of lifting days.': 'Kiểu chia phù hợp với số ngày tập tạ của bạn.',
      'Torso days train chest, back, shoulders and abs; limb days train legs and arms. Works with 3 to 6 lifting days.': 'Ngày thân mình tập ngực, lưng, vai và bụng; ngày tay chân tập chân và tay. Dùng được với 3 đến 6 ngày tập tạ.',
      
      'Torso / Limbs / Full body': 'Thân mình / Tay chân / Toàn thân', 'Torso / Limbs ×2': 'Thân mình / Tay chân ×2', 'Torso ×3 / Limbs ×2': 'Thân mình ×3 / Tay chân ×2', 'Torso / Limbs ×3': 'Thân mình / Tay chân ×3',
      'Torso and limbs twice a week each: one dedicated day of each plus a full-body day.': 'Thân mình và tay chân mỗi phần tập hai lần mỗi tuần: mỗi phần một ngày riêng cộng một ngày toàn thân.',
      'Every muscle 2× per week: torso days for chest, back and shoulders, limb days for legs and arms.': 'Mỗi nhóm cơ tập 2 lần mỗi tuần: ngày thân mình cho ngực, lưng và vai; ngày tay chân cho chân và tay.',
      'Torso 3× and limbs 2× per week; the extra torso day gives chest, back and shoulders more room.': 'Thân mình 3 lần và tay chân 2 lần mỗi tuần; ngày thân mình thêm giúp ngực, lưng và vai có thêm chỗ.',
      'Every muscle 3× per week with torso and limb days alternating: the highest frequency, so it needs good recovery.': 'Mỗi nhóm cơ tập 3 lần mỗi tuần, ngày thân mình và tay chân xen kẽ: tần suất cao nhất nên cần phục hồi tốt.',
      'Split not available with these choices': 'Kiểu chia này không dùng được với các lựa chọn hiện tại',
      'Specialization': 'Chuyên biệt', 'Specialization — your split plus extra days for your priority muscles': 'Chuyên biệt — kiểu chia của bạn cộng thêm ngày cho nhóm cơ ưu tiên',
      'Your recommended split plus one or two extra days that only train your priority muscles. Needs 3 to 6 lifting days and at least one priority muscle.': 'Kiểu chia đề xuất cộng thêm một hoặc hai ngày chỉ tập các nhóm cơ ưu tiên. Cần 3 đến 6 ngày tập tạ và ít nhất một nhóm cơ ưu tiên.',
      'Your usual split plus one extra day that only trains your priority muscles, so they get more weekly sets and more frequency.': 'Kiểu chia thông thường cộng thêm một ngày chỉ tập các nhóm cơ ưu tiên, giúp chúng có nhiều set mỗi tuần và tần suất cao hơn.',
      'Your usual split plus two extra days that only train your priority muscles, so they get more weekly sets and more frequency.': 'Kiểu chia thông thường cộng thêm hai ngày chỉ tập các nhóm cơ ưu tiên, giúp chúng có nhiều set mỗi tuần và tần suất cao hơn.',
      'Intensity techniques': 'Kỹ thuật tăng cường độ', 'optional: a harder last set on a few isolation exercises': 'không bắt buộc: set cuối khó hơn ở vài bài isolation',
      'Drop sets': 'Drop set', 'Drop set': 'Drop set', 'Myo-reps': 'Myo-reps', 'Lengthened partials': 'Lặp một phần ở vị trí giãn dài', 'Partials': 'Một phần',
      'Last set: go to about 1 rep from failure, cut the weight by about 20–25%, and keep going to near failure. Repeat once more if you can.': 'Set cuối: tập tới khi còn khoảng 1 lần là thất bại, giảm mức tạ khoảng 20–25% rồi tiếp tục tới gần thất bại. Lặp lại thêm một lần nếu còn sức.',
      'Last set: one set of 12–20 reps close to failure, then 3–5 mini-sets of 3–5 reps with about 15 s rest. Stop when you cannot reach 3 reps.': 'Set cuối: một set 12–20 lần gần thất bại, rồi 3–5 mini-set 3–5 lần, nghỉ khoảng 15 giây. Dừng khi không đạt nổi 3 lần.',
      'Last set: after your last full rep, keep going with partial reps in the stretched (bottom) half of the range for 5–8 more reps.': 'Set cuối: sau lần lặp đầy đủ cuối cùng, tiếp tục lặp một phần ở nửa dưới (cơ giãn) của biên độ thêm 5–8 lần.',
      'Marked last sets go closer to failure than normal. They count as the last set of that exercise and add about 1 to 2 minutes each. Use them in weeks 3 to 5 of the block, skip them in the deload week, and stop if your joints complain.': 'Các set cuối được đánh dấu tập gần thất bại hơn bình thường. Chúng tính là set cuối của bài đó và thêm khoảng 1–2 phút mỗi bài. Hãy dùng ở tuần 3 đến 5 của chu kỳ, bỏ qua trong tuần giảm tải và dừng lại nếu khớp bị khó chịu.',
      'Finisher (15 min)': 'Phần kết (15 phút)', 'No finisher': 'Không có phần kết', 'Arms, calves and abs finisher on 2 days a week': 'Phần kết tay, bắp chân và bụng, 2 ngày mỗi tuần', 'Arms, calves and abs finisher on every lifting day': 'Phần kết tay, bắp chân và bụng, mỗi ngày tập tạ',
      'Finisher': 'Phần kết', '· supersets: do each pair back to back': '· superset: làm liên tiếp từng cặp bài',
      'A short superset circuit after the main session: biceps with triceps, then calves with abs. Do each pair back to back, then rest. Its sets count toward your weekly totals; skip it on days you are short of time or recovery.': 'Một vòng superset ngắn sau buổi chính: tay trước với tay sau, rồi bắp chân với bụng. Làm liên tiếp từng cặp rồi mới nghỉ. Các set này được tính vào tổng số set hằng tuần; hãy bỏ qua vào những ngày thiếu thời gian hoặc chưa phục hồi.',
      'Finisher not added': 'Chưa thêm phần kết', 'The evening session already trains arms, calves and abs, so no finisher was added.': 'Buổi tối đã tập tay, bắp chân và bụng nên không thêm phần kết.',
      'What do you want?': 'Bạn muốn gì?', 'Both': 'Cả hai', 'Nutrition': 'Dinh dưỡng',
      'Calories, macros and a training plan.': 'Calo, macro và giáo án tập luyện.',
      'Only calories and macros. The form asks just what the numbers need.': 'Chỉ calo và macro. Biểu mẫu chỉ hỏi những gì các con số cần.',
      'Only the workout plan. Body measurements and food settings are hidden.': 'Chỉ giáo án tập luyện. Số đo cơ thể và cài đặt ăn uống được ẩn đi.',
      'Calorie estimate': 'Ước tính calo', 'Standard': 'Tiêu chuẩn', 'Lower: I gain weight easily (−7%)': 'Thấp hơn: tôi dễ tăng cân (−7%)', 'Higher: I lose weight easily (+7%)': 'Cao hơn: tôi dễ giảm cân (+7%)',
      'I know my maintenance calories': 'Tôi biết mức calo duy trì của mình', 'e.g. 2400': 'ví dụ: 2400',
      'Estimates are averages. If your weight drifts at the maintenance number, change this setting or use the Progress tab.': 'Đây là ước tính trung bình. Nếu cân nặng của bạn thay đổi ở mức duy trì, hãy đổi cài đặt này hoặc dùng tab Tiến độ.',
      'Lowers the maintenance estimate by 7%.': 'Giảm ước tính mức duy trì 7%.', 'Raises the maintenance estimate by 7%.': 'Tăng ước tính mức duy trì 7%.',
      'Enter your average daily maintenance, including lifting and cardio. Your own number beats any formula.': 'Nhập mức calo duy trì trung bình mỗi ngày của bạn, đã gồm tập tạ và cardio. Số của riêng bạn đáng tin hơn mọi công thức.',
      'Estimate adjustment': 'Hiệu chỉnh ước tính', 'None': 'Không', 'Your own number': 'Số của riêng bạn',
      'Not sure about your maintenance? Eat your target for 2 to 3 weeks and compare your weekly average weight. Gaining means your real maintenance is lower: use the Calorie estimate setting.': 'Chưa chắc về mức duy trì của bạn? Hãy ăn đúng mục tiêu trong 2–3 tuần rồi so sánh cân nặng trung bình mỗi tuần. Nếu tăng cân nghĩa là mức duy trì thật của bạn thấp hơn: hãy dùng cài đặt Ước tính calo.',
      'Calories & macros': 'Calo & macro', 'Training plan': 'Giáo án tập', 'Progress': 'Tiến độ',
      'Targets come from published sports-science guidelines (ISSN, ACSM and hypertrophy meta-analyses). They are starting points: check your weekly average weight and adjust. Not medical advice — talk to a doctor if you have kidney, liver, heart or blood-sugar conditions.': 'Các mục tiêu dựa trên hướng dẫn khoa học thể thao đã công bố (ISSN, ACSM và các phân tích tổng hợp về phì đại cơ). Đây chỉ là điểm xuất phát: hãy theo dõi cân nặng trung bình mỗi tuần và điều chỉnh. Không phải lời khuyên y tế — hãy hỏi bác sĩ nếu bạn có bệnh về thận, gan, tim hoặc đường huyết.',
      // nutrition results
      'Calories / day': 'Calo / ngày', 'Protein': 'Protein', 'Carbs': 'Carb', 'Fat': 'Chất béo', 'Calories': 'Calo',
      'Daily target': 'Mục tiêu hằng ngày', 'Amount': 'Số lượng', 'Expected change': 'Thay đổi dự kiến', 'Fibre': 'Chất xơ',
      'Water — rest / training day': 'Nước — ngày nghỉ / ngày tập', 'Sodium': 'Natri', '≈ 2.3 g + 0.5–1 g per hour of heavy sweat': '≈ 2.3 g + 0.5–1 g mỗi giờ ra nhiều mồ hôi',
      'Potassium': 'Kali', 'Creatine monohydrate': 'Creatine monohydrate', '3–5 g every day': '3–5 g mỗi ngày',
      'How it was calculated': 'Cách tính', 'Resting burn (BMR)': 'Năng lượng nghỉ (BMR)', 'Formula': 'Công thức', 'Daily steps': 'Bước chân mỗi ngày',
      'Activity multiplier': 'Hệ số vận động', 'Maintenance (TDEE)': 'Duy trì (TDEE)', 'Lean body mass': 'Khối lượng nạc', 'Energy availability': 'Năng lượng khả dụng',
      'Katch–McArdle (uses your lean mass)': 'Katch–McArdle (dùng khối lượng nạc của bạn)',
      'Slow gain — muscle with very little fat': 'Tăng chậm — tăng cơ, rất ít mỡ',
      'How long to cut': 'Cần cắt bao lâu', 'total.': 'tổng cộng.',
      'Calories raised to protect your hormones and muscle': 'Đã tăng calo để bảo vệ nội tiết và cơ bắp',
      'Aggressive cut: keep it short': 'Cắt quyết liệt: nên giữ ngắn',
      'Losing 1.25% of body weight a week works best for 4 to 6 weeks at a time and when you have body fat to spare. Expect more hunger, flatter workouts and a higher risk of losing muscle. Keep protein high, keep lifting heavy, and take a 1-week break at maintenance after each block.': 'Giảm 1.25% cân nặng mỗi tuần hiệu quả nhất trong 4–6 tuần mỗi đợt và khi bạn còn mỡ để giảm. Hãy chuẩn bị tinh thần đói hơn, buổi tập kém hứng hơn và nguy cơ mất cơ cao hơn. Giữ protein cao, tiếp tục tập nặng và nghỉ 1 tuần ở mức duy trì sau mỗi đợt.',
      'Aggressive cut at low body fat': 'Cắt quyết liệt khi mỡ đã thấp',
      'At your body fat this speed puts muscle at real risk. Use Standard (0.75%) or Fast (1%) instead.': 'Với tỉ lệ mỡ của bạn, tốc độ này đe dọa cơ bắp thật sự. Hãy dùng Tiêu chuẩn (0.75%) hoặc Nhanh (1%).',
      'Add your body fat %': 'Hãy nhập tỉ lệ mỡ cơ thể',
      'Without it the app cannot protect a minimum energy intake, so check that the calories above are not too low for you.': 'Thiếu thông tin này, ứng dụng không thể bảo vệ mức năng lượng tối thiểu, nên hãy tự kiểm tra xem calo ở trên có quá thấp với bạn không.',
      'Fast cut at low body fat': 'Cắt nhanh khi mỡ đã thấp',
      'When you are already lean, 1%/week risks losing muscle. 0.5–0.75%/week keeps more of it.': 'Khi đã gọn, 1%/tuần có nguy cơ mất cơ. 0.5–0.75%/tuần giữ được nhiều cơ hơn.',
      'Very low intake': 'Mức ăn quá thấp', 'Long cut ahead': 'Đợt cắt còn dài',
      'Split it into blocks of 12–16 weeks with 4–8 weeks at maintenance in between.': 'Hãy chia thành các đợt 12–16 tuần, xen kẽ 4–8 tuần ở mức duy trì.',
      'Consider cutting or maingaining first': 'Nên cắt hoặc maingain trước',
      'At your body-fat level, a bulk adds mostly fat and lowers insulin sensitivity. A cut or maingain will improve how you look and how you gain later.': 'Với mức mỡ hiện tại, bulk chủ yếu tăng mỡ và làm giảm độ nhạy insulin. Cắt hoặc maingain sẽ giúp bạn đẹp hơn và tăng cơ tốt hơn về sau.',
      'Progress adjustment': 'Điều chỉnh theo tiến độ', 'Keto and heavy lifting': 'Keto và tập nặng',
      'Evidence for muscle gain on very low carbs is limited, and high-volume sessions often feel flat for the first 2 to 4 weeks. Keep sodium, potassium and magnesium up. If training suffers, switch to Low carb and eat some carbs around your session.': 'Bằng chứng về tăng cơ khi ăn rất ít carb còn hạn chế, và các buổi tập khối lượng lớn thường kém hứng trong 2–4 tuần đầu. Hãy bổ sung đủ natri, kali và magie. Nếu buổi tập bị ảnh hưởng, hãy chuyển sang Ít carb và ăn một ít carb quanh buổi tập.',
      'Calorie cycling is off for this plan': 'Giáo án này không dùng calo thay đổi theo ngày',
      'Keto, or too little room above the minimum safe intake, means every day uses the same calories.': 'Do chọn Keto, hoặc do không còn đủ khoảng trống trên mức nạp an toàn tối thiểu, nên mọi ngày dùng cùng một mức calo.',
      'Lifting days vs rest days': 'Ngày tập tạ so với ngày nghỉ', 'Day type': 'Loại ngày',
      'Weekly check-in': 'Kiểm tra hằng tuần',
      'Weigh every morning after the toilet; compare': 'Cân mỗi sáng sau khi đi vệ sinh; so sánh', 'weekly averages': 'trung bình theo tuần', ', not single days.': ', không so từng ngày riêng lẻ.',
      'Losing slower than target for 2 weeks → cut 100–150 kcal (mostly carbs/fat) or add 2,000 steps.': 'Giảm chậm hơn mục tiêu 2 tuần → giảm 100–150 kcal (chủ yếu carb/chất béo) hoặc thêm 2,000 bước.',
      'Gaining slower than target for 2–3 weeks → add 100–150 kcal.': 'Tăng chậm hơn mục tiêu 2–3 tuần → thêm 100–150 kcal.',
      'Losing faster than target or strength dropping → add 100–150 kcal.': 'Giảm nhanh hơn mục tiêu hoặc sức mạnh đi xuống → thêm 100–150 kcal.',
      'Gaining faster than target or waist growing quickly → remove 100–150 kcal.': 'Tăng nhanh hơn mục tiêu hoặc vòng eo tăng nhanh → bớt 100–150 kcal.',
      'Measure your waist at the navel weekly and take photos monthly.': 'Đo vòng eo ngang rốn mỗi tuần và chụp ảnh mỗi tháng.',
      'Habits that matter': 'Thói quen quan trọng',
      'Sleep 7–9 hours; no caffeine within ~9 h of bed (13 h for a big pre-workout).': 'Ngủ 7–9 tiếng; không dùng caffeine trong khoảng 9 tiếng trước khi ngủ (13 tiếng với pre-workout mạnh).',
      '8,000–12,000 steps a day; take a 1-week diet break at maintenance every 6–8 weeks.': '8,000–12,000 bước mỗi ngày; nghỉ diet 1 tuần ở mức duy trì mỗi 6–8 tuần.',
      '8,000–12,000 steps a day; take a 1-week diet break at maintenance every 4 weeks.': '8,000–12,000 bước mỗi ngày; nghỉ diet 1 tuần ở mức duy trì mỗi 4 tuần.',
      '7,000–10,000 steps a day plus 1–2 short, easy cardio sessions per week.': '7,000–10,000 bước mỗi ngày cùng 1–2 buổi cardio nhẹ, ngắn mỗi tuần.',
      'Eat protein and vegetables first in a meal; a 10-minute walk after big meals helps blood sugar.': 'Ăn đạm và rau trước trong bữa; đi bộ 10 phút sau bữa lớn giúp ổn định đường huyết.',
      'Keep alcohol low — it blunts muscle building and sleep.': 'Hạn chế rượu bia — nó làm giảm khả năng tăng cơ và chất lượng giấc ngủ.',
      'After the cut': 'Sau giai đoạn cắt',
      'Calories below assume the same training and activity as now. Your lean mass should be about the same, so maintenance stays close to today\'s number; re-check it with your weekly average weight.': 'Số calo bên dưới giả định bạn tập và vận động như hiện tại. Khối lượng nạc gần như giữ nguyên nên mức duy trì sẽ gần với con số hôm nay; hãy kiểm tra lại bằng cân nặng trung bình mỗi tuần.',
      'Next phase': 'Giai đoạn tiếp theo', 'Weight / week': 'Cân nặng / tuần', 'Maintain': 'Duy trì', 'Maingain': 'Maingain', 'Lean bulk': 'Lean bulk (tăng nạc)', 'steady': 'giữ nguyên', 'Use this': 'Dùng mục này',
      'Step calories up over 1 to 2 weeks (about 100–200 kcal a week, mostly carbs) instead of jumping straight to the new number.': 'Tăng calo dần trong 1–2 tuần (khoảng 100–200 kcal mỗi tuần, chủ yếu carb) thay vì nhảy thẳng lên con số mới.',
      'Hold maintenance for 2 to 4 weeks first if you feel run down, then move to Maingain or a Lean bulk.': 'Nếu thấy mệt mỏi, hãy giữ mức duy trì 2–4 tuần trước, rồi chuyển sang Maingain hoặc Lean bulk.',
      'Keep training: switch the goal above and the plan gives every muscle its full weekly sets back (cut plans trim non-priority muscles by about 15%). Start a fresh 6-week block at about 3 RIR with last block\'s weights, then keep using double progression and add weight whenever you reach the top of the rep range.': 'Tiếp tục tập: đổi mục tiêu ở trên và giáo án sẽ trả lại đủ số set mỗi tuần cho mọi nhóm cơ (giáo án cắt giảm khoảng 15% set của các nhóm không ưu tiên). Bắt đầu chu kỳ 6 tuần mới ở mức khoảng 3 RIR với mức tạ của chu kỳ trước, rồi tiếp tục tăng tiến kép và tăng tạ mỗi khi bạn đạt số lần lặp cao nhất trong khoảng.',
      'Strength should climb as calories return. If weight rises faster than the rate above, remove 100–150 kcal.': 'Sức mạnh sẽ tăng khi calo quay lại. Nếu cân nặng tăng nhanh hơn tốc độ ở trên, hãy bớt 100–150 kcal.',
      // training
      'Every muscle 2× per week in two longer sessions.': 'Mỗi nhóm cơ tập 2 lần mỗi tuần trong hai buổi dài hơn.',
      'Every muscle 3× per week — ideal when you can only train three days.': 'Mỗi nhóm cơ tập 3 lần mỗi tuần — lý tưởng khi bạn chỉ tập được ba ngày.',
      'Every muscle 2× per week with short, focused sessions.': 'Mỗi nhóm cơ tập 2 lần mỗi tuần với các buổi ngắn, tập trung.',
      'Every muscle 2× per week with more room for extra weak-point volume.': 'Mỗi nhóm cơ tập 2 lần mỗi tuần, còn nhiều chỗ cho khối lượng bổ sung ở điểm yếu.',
      'Every muscle 2× per week; highest volume capacity for advanced lifters.': 'Mỗi nhóm cơ tập 2 lần mỗi tuần; khả năng chịu khối lượng cao nhất cho người tập nâng cao.',
      'Full body ×2': 'Toàn thân ×2', 'Full body ×3': 'Toàn thân ×3', 'Upper / Lower': 'Thân trên / Thân dưới',
      'Upper / Lower / Push / Pull / Legs': 'Trên / Dưới / Đẩy / Kéo / Chân', 'Push / Pull / Legs ×2': 'Đẩy / Kéo / Chân ×2',
      'Pick at least 2 training days': 'Hãy chọn ít nhất 2 ngày tập', 'Choose your lifting days in the Training section (2 to 6 days).': 'Chọn ngày tập tạ trong mục Tập luyện (từ 2 đến 6 ngày).',
      'These get extra weekly sets and go first in each session while you\'re fresh.': 'Các nhóm này được thêm set mỗi tuần và tập đầu buổi khi bạn còn khỏe.',
      'No weak points picked': 'Chưa chọn nhóm cơ cần cải thiện', 'Choose muscles in the form to add extra volume to them.': 'Hãy chọn nhóm cơ trong biểu mẫu để thêm khối lượng cho chúng.',
      'Science-based style: 2 hard sets per exercise': 'Phong cách theo khoa học: 2 set nặng mỗi bài',
      'Fewer sets per exercise but every set close to failure, with longer rests and more exercise variety per muscle. Weekly sets per muscle stay in the 10–20 range that research links to the most growth.': 'Ít set hơn mỗi bài nhưng mọi set đều gần mức thất bại, nghỉ lâu hơn và nhiều bài đa dạng hơn cho mỗi nhóm cơ. Số set mỗi tuần của mỗi nhóm cơ vẫn nằm trong khoảng 10–20 mà nghiên cứu cho là tăng cơ tốt nhất.',
      'Two sessions on training days': 'Hai buổi vào ngày tập', 'Evening small-muscle sessions': 'Buổi tối cho nhóm cơ nhỏ',
      'No time limit': 'Không giới hạn thời gian', 'Lots of priorities': 'Quá nhiều nhóm ưu tiên',
      'Priority muscles are never trimmed, so sessions get long. Above 6 priorities the extra sets are shared between them, so each one gets less. Picking 2 to 4 brings them up fastest.': 'Các nhóm ưu tiên không bị cắt bớt nên buổi tập sẽ dài. Trên 6 nhóm ưu tiên, số set thêm được chia đều nên mỗi nhóm nhận ít hơn. Chọn 2 đến 4 nhóm sẽ cải thiện nhanh nhất.',
      'Cut volume': 'Khối lượng khi cắt', 'While you cut, muscles that are not priorities get about 15% fewer weekly sets. Priority muscles keep full volume. Switch the goal to Maingain or Bulk to get full volume back.': 'Khi đang cắt, các nhóm cơ không ưu tiên có ít hơn khoảng 15% số set mỗi tuần. Nhóm ưu tiên giữ nguyên khối lượng. Chuyển mục tiêu sang Maingain hoặc Bulk để lấy lại đủ khối lượng.',
      'Some sets were trimmed to fit your session length': 'Một số set đã được cắt để vừa thời lượng buổi tập',
      'Non-priority muscles lost a few sets. Choose a longer session or more days to train everything at full volume.': 'Các nhóm không ưu tiên bị mất vài set. Hãy chọn buổi tập dài hơn hoặc nhiều ngày hơn để tập đủ khối lượng cho mọi nhóm.',
      'Some sessions run over your time limit': 'Một số buổi vượt quá giới hạn thời gian', 'Per-session cap reached': 'Đã chạm giới hạn mỗi buổi',
      'Not enough different exercises': 'Không đủ bài tập khác nhau', 'Missing equipment': 'Thiếu thiết bị',
      'Exercises that commonly aggravate these joints were skipped. This is a convenience filter, not medical advice: use a pain-free range, stop anything that hurts, and see a physio or doctor if pain persists.': 'Các bài thường gây khó chịu cho những khớp này đã được bỏ qua. Đây chỉ là bộ lọc tiện lợi, không phải lời khuyên y tế: hãy tập trong biên độ không đau, dừng bất cứ bài nào gây đau, và gặp bác sĩ hoặc chuyên gia vật lý trị liệu nếu còn đau.',
      'Swapped exercises': 'Bài đã đổi', 'You changed some exercises. Swaps only apply while the same slot exists in the plan.': 'Bạn đã đổi một số bài. Việc đổi chỉ áp dụng khi vị trí đó vẫn còn trong giáo án.', 'Reset swaps': 'Đặt lại bài đã đổi',
      'Swap': 'Đổi bài', 'Swap exercise': 'Đổi bài tập', 'Priority': 'Ưu tiên',
      'Hard sets per muscle per week': 'Số set nặng mỗi nhóm cơ mỗi tuần',
      'Direct sets only. Compound lifts add extra indirect work (pressing for triceps and front delts, rows for biceps, squats for glutes).': 'Chỉ tính set trực tiếp. Các bài compound còn cộng thêm tác động gián tiếp (đẩy cho tay sau và vai trước, kéo cho tay trước, squat cho mông).',
      'Your week': 'Tuần của bạn', 'Rest': 'Nghỉ', 'No cardio added': 'Chưa thêm cardio',
      'Add sessions in the Cardio section of the form. Incline walking and cycling are the easiest to recover from alongside lifting.': 'Hãy thêm buổi tập trong mục Cardio của biểu mẫu. Đi bộ lên dốc và đạp xe là hai loại dễ phục hồi nhất khi tập kèm tạ.',
      '· leg day: do it after lifting or 6+ h apart': '· ngày tập chân: làm sau khi tập tạ hoặc cách ít nhất 6 giờ',
      'Morning': 'Buổi sáng', 'Evening': 'Buổi tối', 'Evening · small muscles': 'Buổi tối · nhóm cơ nhỏ',
      'Exercise': 'Bài tập', 'Sets': 'Set', 'Reps': 'Số lần', 'RIR': 'RIR',
      '6-week block': 'Chu kỳ 6 tuần', 'Deload: half the sets, 3–4 RIR': 'Giảm tải: một nửa số set, 3–4 RIR', 'Deload: 1 set per exercise, 3 RIR': 'Giảm tải: 1 set mỗi bài, 3 RIR', '1–2 RIR: find your weights': '1–2 RIR: tìm mức tạ phù hợp',
      'How to progress': 'Cách tăng tiến', 'Machine tips': 'Mẹo dùng máy',
      'Double progression: hit the top of the rep range on every set, then add the smallest weight step (one pin or 2.5–5 kg plate).': 'Tăng tiến kép: đạt số lần lặp cao nhất của khoảng ở mọi set, rồi thêm mức tạ nhỏ nhất (một chốt hoặc đĩa 2.5–5 kg).',
      'When set 1 reaches the top of the rep range, add the smallest weight step next session.': 'Khi set 1 đạt số lần lặp cao nhất của khoảng, hãy thêm mức tạ nhỏ nhất ở buổi sau.',
      'On isolation exercises you can add a few lengthened partials (bottom half of the rep) after the last full rep.': 'Ở các bài isolation, bạn có thể thêm vài lần lặp một phần ở vị trí cơ giãn dài (nửa dưới của động tác) sau lần lặp đầy đủ cuối cùng.',
      'RIR = reps in reserve: how many more clean reps you could have done.': 'RIR = số lần còn dư: bạn còn làm được thêm bao nhiêu lần đúng kỹ thuật.',
      'Log every set. Keep the same exercises for the whole 6 weeks.': 'Ghi lại mọi set. Giữ nguyên các bài trong cả 6 tuần.',
      'Warm up with 2–3 lighter ramp-up sets on the first exercise for each muscle.': 'Khởi động bằng 2–3 set nhẹ dần ở bài đầu tiên của mỗi nhóm cơ.',
      'Set the seat so the machine\'s pivot lines up with your joint (elbow, knee or shoulder).': 'Chỉnh ghế để trục xoay của máy thẳng hàng với khớp của bạn (khuỷu tay, đầu gối hoặc vai).',
      'Plate-loaded machines: add plates evenly to both sides; note your settings in your log.': 'Máy gắn đĩa: lắp đĩa đều hai bên; ghi lại cài đặt máy trong nhật ký.',
      'Control the lowering for 2–3 s and use the full range, especially the stretched position.': 'Kiểm soát nhịp hạ trong 2–3 giây và dùng hết biên độ, nhất là ở vị trí cơ giãn.',
      'Swap any exercise that hurts a joint — untick that machine and the plan updates.': 'Đổi bất kỳ bài nào gây đau khớp — bỏ chọn máy đó và giáo án sẽ tự cập nhật.',
      // progress
      'Progress tracker': 'Theo dõi tiến độ', 'Weigh in each morning; the app compares your trend with your target.': 'Cân mỗi sáng; ứng dụng so sánh xu hướng của bạn với mục tiêu.',
      'Date': 'Ngày', 'Weight': 'Cân nặng', 'Add weigh-in': 'Thêm lần cân', 'Latest': 'Gần nhất', '7-day average': 'Trung bình 7 ngày', 'Change since first': 'Thay đổi từ lần đầu', 'Trend (4 weeks)': 'Xu hướng (4 tuần)',
      'Add your first weigh-in': 'Hãy thêm lần cân đầu tiên',
      'Weigh yourself every morning after the toilet, before eating. After two weeks the app can check your progress against your target and suggest a calorie change.': 'Hãy cân mỗi sáng sau khi đi vệ sinh, trước khi ăn. Sau hai tuần, ứng dụng có thể so tiến độ của bạn với mục tiêu và gợi ý điều chỉnh calo.',
      'Keep logging': 'Tiếp tục ghi chép', 'Eat a little more': 'Ăn nhiều hơn một chút', 'Eat a little less': 'Ăn ít hơn một chút', 'Apply this change': 'Áp dụng thay đổi này', 'On track': 'Đúng tiến độ',
      'It is already included in your targets.': 'Mức này đã được tính trong mục tiêu của bạn.', 'Reset to plan': 'Đặt lại theo giáo án',
      'Entries are saved in this browser under the selected lifter. Single days jump around by 1 to 2 kg from water and food, so the trend matters more than any one weigh-in.': 'Dữ liệu được lưu trong trình duyệt này theo người tập đang chọn. Cân nặng từng ngày dao động 1–2 kg do nước và thức ăn, nên xu hướng quan trọng hơn bất kỳ lần cân nào.',
      'Weight over time': 'Cân nặng theo thời gian',
      // toasts
      'Type a name first, then save.': 'Hãy nhập tên trước rồi lưu.', 'Saving is blocked in this browser.': 'Trình duyệt này đang chặn việc lưu.', 'Pick a saved lifter to delete.': 'Hãy chọn một người tập đã lưu để xóa.',
      'Copy the link from the address bar.': 'Hãy sao chép liên kết từ thanh địa chỉ.', 'Link copied — send it to a friend.': 'Đã sao chép liên kết — hãy gửi cho bạn bè.',
      'Enter a date and a weight.': 'Hãy nhập ngày và cân nặng.', 'That weight does not look right.': 'Cân nặng này có vẻ chưa đúng.', 'Weigh-in added': 'Đã thêm lần cân',
      'Calories adjusted': 'Đã điều chỉnh calo', 'Adjustment reset': 'Đã đặt lại điều chỉnh', 'Swaps reset': 'Đã đặt lại bài đã đổi',
    },
    patterns: [
      [/^(\d+) days?$/, '$1 ngày'], [/^(\d+) min$/, '$1 phút'], [/^~(\d+) min$/, '~$1 phút'], [/^([\d–]+) min$/, '$1 phút'], [/^(\d+) weeks$/, '$1 tuần'], [/^Week (\d)$/, 'Tuần $1'],
      [/^Speed \((km\/h|mph)\)$/, 'Tốc độ ($1)'], [/^Weight \((kg|lb)\)$/, 'Cân nặng ($1)'], [/^Body weight \((kg|lb)\)$/, 'Cân nặng ($1)'],
      [/^(Stationary bike|Elliptical|Stair climber|Rowing machine) \((easy|moderate|hard)\)$/, (m, n, l) => `${trStr(n)} (${{ easy: 'nhẹ', moderate: 'vừa', hard: 'nặng' }[l]})`],
      [/^\+ (\d+) min cardio$/, '+ $1 phút cardio'], [/^\+ ([\d,]+) kcal\/day$/, '+ $1 kcal/ngày'], [/^Cardio \(([\d,]+) kcal\/week\)$/, 'Cardio ($1 kcal/tuần)'],
      [/^(\d+) min · ([\d.]+) (mph|km\/h) · ([\d.]+)% incline$/, '$1 phút · $2 $3 · dốc $4%'],
      [/^(\d+) min moderate and (\d+) min vigorous\. Health guidelines suggest 150–300 min of moderate or 75–150 min of vigorous activity per week\.( These calories are already added to your daily calorie target\.)?$/, (m, a2, b2, tail) => `${a2} phút vừa và ${b2} phút nặng. Khuyến nghị sức khỏe là 150–300 phút vận động vừa hoặc 75–150 phút vận động nặng mỗi tuần.${tail ? ' Số calo này đã được cộng vào mục tiêu calo hằng ngày.' : ''}`],
      [/^Cardio: (\d+) min\/week \(≈ ([\d,]+) kcal\)$/, 'Cardio: $1 phút/tuần (≈ $2 kcal)'], [/^Cardio: (\d+) min\/week$/, 'Cardio: $1 phút/tuần'],
      [/^Counts as × ([\d.]+) on your resting burn, before lifting and cardio\. Use your weekly average and leave out the treadmill sessions you add below\.$/, 'Tính là × $1 trên năng lượng nghỉ, chưa tính tập tạ và cardio. Hãy dùng số trung bình mỗi tuần và không tính các buổi chạy bộ bạn thêm ở bên dưới.'],
      [/^Your (Cut|Maingain|Bulk) targets$/, 'Mục tiêu $1 của bạn'], [/^(.+)'s (Cut|Maingain|Bulk) targets$/, 'Mục tiêu $2 của $1'],
      [/^Lose about ([\d.]+)% of body weight per week \(held back by the minimum-intake floor\)$/, 'Giảm khoảng $1% cân nặng mỗi tuần (bị giới hạn bởi mức nạp tối thiểu)'],
      [/^Lose about ([\d.]+)% of body weight per week$/, 'Giảm khoảng $1% cân nặng mỗi tuần'], [/^Gain about ([\d.]+)% of body weight per week$/, 'Tăng khoảng $1% cân nặng mỗi tuần'],
      [/^kcal · maintenance ≈ ([\d,]+)$/, 'kcal · duy trì ≈ $1'], [/^([\d.]+) g\/kg body weight$/, '$1 g/kg cân nặng'],
      [/^Calories from protein (\d+)%, carbs (\d+)%, fat (\d+)%$/, 'Calo từ protein $1%, carb $2%, chất béo $3%'],
      [/^Protein (\d+)%$/, 'Protein $1%'], [/^Carbs (\d+)%$/, 'Carb $1%'], [/^Fat (\d+)%$/, 'Chất béo $1%'],
      [/^([+−])([\d.]+) (kg|lb) \/ week \(([+−][\d.]+%)\)$/, '$1$2 $3 / tuần ($4)'], [/^Protein per meal \((\d+) meals\)$/, 'Protein mỗi bữa ($1 bữa)'],
      [/^([\d.]+) g\+ \(fruit, veg, potatoes\)$/, '$1 g+ (trái cây, rau, khoai tây)'], [/^(\d+) kcal\/kg lean( — low)?$/, (m, n, low) => `${n} kcal/kg nạc${low ? ' — thấp' : ''}`],
      [/^Goal weight at (\d+)% body fat ≈$/, 'Cân nặng mục tiêu ở mức $1% mỡ ≈'], [/^\(lose ≈ ([\d.]+ (?:kg|lb))\)\.\s+At this rate that takes about$/, '(giảm ≈ $1). Với tốc độ này mất khoảng'],
      [/^, plus (\d+) one-week diet breaks? at maintenance =$/, ', cộng $1 tuần nghỉ diet ở mức duy trì ='],
      [/^Eating ([\d,]+) kcal would leave less than 30 kcal per kg of lean mass after training \(low energy availability\)\. The target was raised to ([\d,]+) kcal, so fat loss will be a little slower\.$/, 'Ăn $1 kcal sẽ khiến năng lượng còn lại sau tập dưới 30 kcal mỗi kg khối lượng nạc (thiếu năng lượng khả dụng). Mục tiêu được nâng lên $2 kcal, nên giảm mỡ sẽ chậm hơn một chút.'],
      [/^Calories were set to the minimum of (\d+) kcal\. Talk to a doctor or dietitian before eating less\.$/, 'Calo được đặt ở mức tối thiểu $1 kcal. Hãy hỏi bác sĩ hoặc chuyên gia dinh dưỡng trước khi ăn ít hơn.'],
      [/^Your target includes ([+−]\d+) kcal a day from your weight log\. Reset it on the Progress tab\.$/, 'Mục tiêu của bạn đã gồm $1 kcal mỗi ngày từ nhật ký cân nặng. Hãy đặt lại ở tab Tiến độ.'],
      [/^Protein and fat stay the same every day; carbs move with training\. Your weekly average is still ([\d,]+) kcal a day\. Cardio-only days count as rest days\.$/, 'Protein và chất béo giữ nguyên mỗi ngày; carb thay đổi theo buổi tập. Trung bình mỗi tuần của bạn vẫn là $1 kcal mỗi ngày. Ngày chỉ tập cardio được tính là ngày nghỉ.'],
      [/^Lifting day \((\d+) per week\)$/, 'Ngày tập tạ ($1 ngày/tuần)'], [/^Rest day \((\d+) per week\)$/, 'Ngày nghỉ ($1 ngày/tuần)'],
      [/^(\d)-day (.+)$/, (m, n, name) => `${n} ngày · ${trStr(name)}`],
      [/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) · (.+)$/, (m, d, name) => `${DAY_VI[d]} · ${trStr(name)}`],
      [/^(2 sessions · )?(\d+) sets · ~(\d+) min( \+ cardio)?( \+ finisher)?$/, (m, two, s, mins, c, f) => `${two ? '2 buổi · ' : ''}${s} set · ~${mins} phút${c ? ' + cardio' : ''}${f ? ' + phần kết' : ''}`],
      [/^Priority: (.+)$/, (m, l) => `Ưu tiên: ${trList(l)}`], [/^Joint-friendly mode: (.+)$/, (m, l) => `Chế độ thân thiện với khớp: ${trList(l)}`],
      [/^Delts, arms, calves and abs move to a short evening session, so the morning session has more time for the big lifts\. Leave at least 6 hours between sessions and eat a protein meal \(≈ (\d+) g\) in between\.$/, 'Vai, tay, bắp chân và bụng chuyển sang buổi tối ngắn, nhờ đó buổi sáng có nhiều thời gian hơn cho các bài nặng. Cách nhau ít nhất 6 tiếng giữa hai buổi và ăn một bữa có protein (≈ $1 g) ở giữa.'],
      [/^Each day's volume is shared between a morning and an evening session, so every set is done fresher\. Leave at least 6 hours between sessions and eat a protein meal \(≈ (\d+) g\) in between\.$/, 'Khối lượng mỗi ngày được chia cho buổi sáng và buổi tối, nên mọi set đều tập khi còn khỏe hơn. Cách nhau ít nhất 6 tiếng giữa hai buổi và ăn một bữa có protein (≈ $1 g) ở giữa.'],
      [/^Nothing is trimmed for time\. Sessions average about (\d+) min, the longest about (\d+) min\.( Sessions over about 2 hours usually mean the late sets are done tired; consider another training day, fewer priorities, or splitting the day into two sessions\.)?$/, (m, a, l, long) => `Không có set nào bị cắt vì thời gian. Buổi tập trung bình khoảng ${a} phút, buổi dài nhất khoảng ${l} phút.${long ? ' Buổi tập trên khoảng 2 tiếng thường khiến các set cuối làm trong lúc mệt; hãy cân nhắc thêm một ngày tập, bớt nhóm ưu tiên hoặc chia ngày đó thành hai buổi.' : ''}`],
      [/^(.+) keep minimum volume for every muscle, so they run a bit long\. Pick fewer priorities, a longer session, or more days\.$/, (m, l) => `${l.split(', ').map(x => trStr(x.replace(' (evening)', '')) + (x.includes('(evening)') ? ' (buổi tối)' : '')).join(', ')} giữ khối lượng tối thiểu cho mọi nhóm cơ nên hơi dài. Hãy chọn ít nhóm ưu tiên hơn, buổi tập dài hơn hoặc thêm ngày tập.`],
      [/^(.+) hit the limit of about 8 useful sets per session, so the extra sets were dropped\. More training days would spread them out\.$/, (m, l) => `${trList(l)} đã chạm giới hạn khoảng 8 set hữu ích mỗi buổi nên các set thừa bị bỏ. Thêm ngày tập sẽ giúp dàn đều chúng.`],
      [/^(.+) ran out of different exercises with your ticked equipment, so a few sets were left out to keep 2 sets per exercise\. Tick more machines or cables to get the full volume\.$/, (m, l) => `${trList(l)} hết bài tập khác nhau với thiết bị bạn đã chọn, nên một vài set bị bỏ để giữ 2 set mỗi bài. Hãy chọn thêm máy hoặc cáp để có đủ khối lượng.`],
      [/^No exercise is left for: (.+)\. Tick dumbbells\/bench or a matching machine, or switch off a joint filter\.$/, (m, l) => `Không còn bài tập nào cho: ${trList(l)}. Hãy chọn tạ đơn/ghế hoặc một máy phù hợp, hoặc tắt bộ lọc khớp.`],
      [/^Set 1: take it to (failure|about 1 rep from failure) in the rep range\. Set 2: same weight \(or about 10% lighter\) to the same effort\.$/, (m, f) => `Set 1: tập tới ${f === 'failure' ? 'mức thất bại' : 'cách thất bại khoảng 1 lần'} trong khoảng số lần lặp. Set 2: cùng mức tạ (hoặc nhẹ hơn khoảng 10%) với cùng nỗ lực.`],
      [/^([\d–]+) RIR, beat last week$/, '$1 RIR, vượt tuần trước'],
      [/^(kg|lb) · (\d+) weigh-ins$/, '$1 · $2 lần cân'], [/^target ([+−][\d.]+ (?:kg|lb)) \/ week$/, 'mục tiêu $1 / tuần'], [/^([+−][\d.]+ (?:kg|lb)) \/ week$/, '$1 / tuần'],
      [/^The app needs at least 6 weigh-ins spread over 14 days( since your last adjustment)? to judge your trend \((\d+) so far\)\.$/, (m, s, n) => `Ứng dụng cần ít nhất 6 lần cân trải đều trong 14 ngày${s ? ' kể từ lần điều chỉnh gần nhất' : ''} để đánh giá xu hướng của bạn (hiện có ${n}).`],
      [/^Your trend is (.+) but your target is (.+)\. Change your calories by ([+−]\d+) kcal a day \(about ([\d,]+) kcal\)\.$/, (m, a, b, c, d) => `Xu hướng của bạn là ${wkVi(a)} nhưng mục tiêu là ${wkVi(b)}. Hãy đổi calo ${c} kcal mỗi ngày (khoảng ${d} kcal).`],
      [/^Your trend is (.+) against a target of (.+)\. Keep your calories where they are\.$/, (m, a, b) => `Xu hướng của bạn là ${wkVi(a)} so với mục tiêu ${wkVi(b)}. Hãy giữ nguyên calo.`],
      [/^Current adjustment: ([+−]\d+) kcal a day$/, 'Điều chỉnh hiện tại: $1 kcal mỗi ngày'],
      [/^(.+) machines — (upper|lower) body$/, (m, b, w) => `Máy ${b} — thân ${w === 'upper' ? 'trên' : 'dưới'}`], [/^Gym: (.+)$/, (m, n) => `Phòng tập: ${trStr(n)}`],
      [/^(.+) needs 3 to 6 lifting days( and at least one priority muscle)?, so the recommended split was used instead\.$/, (m, n, pr) => `${trStr(n)} cần 3 đến 6 ngày tập tạ${pr ? ' và ít nhất một nhóm cơ ưu tiên' : ''}, nên đã dùng kiểu chia đề xuất.`],
      [/^(.+\.) Not available with your current choices: the recommended split is used instead\.$/, (m, d) => `${trStr(d)} Không dùng được với lựa chọn hiện tại: sẽ dùng kiểu chia đề xuất.`],
      [/^(.+) \+ specialization$/, (m, n) => `${trStr(n)} + chuyên biệt`], [/^Finisher · ~(\d+) min$/, 'Phần kết · ~$1 phút'],
      [/^Saved (.+)$/, 'Đã lưu $1'], [/^Loaded (.+)$/, 'Đã tải $1'], [/^Deleted (.+)$/, 'Đã xóa $1'], [/^Switched to (Bulk|Maingain) targets$/, 'Đã chuyển sang mục tiêu $1'],
    ],
    units: s => s.replace(/\bmin\b/g, 'phút').replace(/\bsets\b/g, 'set').replace(/\bweeks\b/g, 'tuần').replace(/\bweek\b/g, 'tuần').replace(/\bdays\b/g, 'ngày').replace(/\bday\b/g, 'ngày').replace(/\bper\b/g, 'mỗi'),
  };
  Object.keys(SESS_VI).forEach(b => ['', ' A', ' B', ' C'].forEach(sx => { VI.exact[b + sx] = SESS_VI[b] + sx; }));
  Object.entries(DAY_VI).forEach(([k, v]) => { VI.exact[k] = v; });

  const LANGS = { en: null, vi: VI };
  let LANG = 'en';
  const EN_TITLE = document.title;
  function trStr(s) {
    const L = LANGS[LANG];
    if (!L) return s;
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const core = m[2];
    if (!core) return s;
    let out = L.exact[core];
    if (out === undefined) for (const [re, rep] of L.patterns) { if (re.test(core)) { out = core.replace(re, rep); break; } }
    if (out === undefined && L.units && core.length <= 48 && /\d/.test(core)) { const u = L.units(core); if (u !== core) out = u; }
    return out === undefined ? s : m[1] + out + m[3];
  }
  const trList = (s, sep = ', ') => s.split(sep).map(x => trStr(x)).join(sep);
  function applyLang(root) {
    root = root || document.body;
    const L = LANGS[LANG];
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = w.nextNode())) {
      if (/^(SCRIPT|STYLE)$/.test(node.parentNode.nodeName)) continue;
      if (node.__en === undefined) node.__en = node.nodeValue;
      const out = L ? trStr(node.__en) : node.__en;
      if (node.nodeValue !== out) node.nodeValue = out;
    }
    root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el => {
      for (const at of ['placeholder', 'aria-label', 'title']) {
        if (!el.hasAttribute(at)) continue;
        const k = { placeholder: 'enPlaceholder', 'aria-label': 'enAria', title: 'enTitle' }[at];
        if (el.dataset[k] === undefined) el.dataset[k] = el.getAttribute(at);
        const out = L ? trStr(el.dataset[k]) : el.dataset[k];
        if (el.getAttribute(at) !== out) el.setAttribute(at, out);
      }
    });
  }
  function setLang(l) {
    LANG = LANGS[l] !== undefined ? l : 'en';
    document.documentElement.lang = LANG;
    document.title = LANG === 'en' ? EN_TITLE : trStr(EN_TITLE);
    applyLang(document.body);
    if ($('lang')) $('lang').value = LANG;
  }

  // ---------------------------------------------------------------- DOM helpers
  const $ = id => document.getElementById(id);
  const parseJson = (s, d) => { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : d; } catch (_) { return d; } };
  let lastPlan = null;
  // 'What do you want?' hides the form fields and result tabs that the choice does not need
  let SCOPE_NUT = [], SCOPE_TRAIN = [];
  function buildScopeLists() {
    const box = id => $(id).closest('.field, fieldset');
    SCOPE_NUT = ['sex', 'age', 'height-cm', 'height-ft', 'weight', 'bf', 'steps', 'calib', 'cycle'].map(box)
      .concat([document.querySelector('.cut-only'), document.querySelector('fieldset.macro')]);
    SCOPE_TRAIN = ['gym', 'style', 'split', 'double', 'pm-session', 'finisher', 'weak-list', 'joint-list', 'injury-list', 'tech-list'].map(box)
      .concat([document.querySelector('details.equip')]);
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const r0 = n => Math.round(n);
  const r5 = n => Math.round(n / 5) * 5;
  const fmt = n => r0(n).toLocaleString('en-US');

  function toast(msg) {
    const t = $('toast'); t.textContent = LANG === 'en' ? msg : trStr(msg); t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 2200);
  }

  // ---------------------------------------------------------------- Build form pieces
  function buildWeakChips() {
    $('weak-list').innerHTML = WEAK_GROUPS.map(([group, ids]) => `<div class="wk-group" role="group" aria-label="${esc(group)}"><b>${esc(group)}</b><div class="chips">${ids.map(id =>
      `<label class="chip"><input type="checkbox" id="weak-${id}" value="${id}"><span>${esc(weakLabel(id))}</span></label>`).join('')}</div></div>`).join('');
  }
  function buildTechChips() {
    $('tech-list').innerHTML = TECHS.map(([id, label]) =>
      `<label class="chip"><input type="checkbox" value="${id}"><span>${esc(label)}</span></label>`).join('');
  }
  function buildJointChips() {
    $('joint-list').innerHTML = JOINTS.map(([id, label]) =>
      `<label class="chip"><input type="checkbox" value="${id}"><span>${esc(label)}</span></label>`).join('');
  }
  function buildInjuryChips() {
    $('injury-list').innerHTML = INJURY_AREAS.map(([id, label]) =>
      `<label class="chip"><input type="checkbox" value="${id}"><span>${esc(label)}</span></label>`).join('');
  }
  function buildDayChips() {
    $('day-list').innerHTML = WEEK.map(d =>
      `<label class="chip day"><input type="checkbox" id="day-${d}" value="${d}"${DEFAULT_DAYS[4].includes(d) ? ' checked' : ''}><span>${d}</span></label>`).join('');
  }
  function setTrainDays(list) {
    document.querySelectorAll('#day-list input').forEach(i => { i.checked = list.includes(i.value); });
  }

  function speedOut(kmh, units) { return units === 'imperial' ? (kmh / KMH_PER_MPH).toFixed(1) : kmh.toFixed(1); }
  function renderCardioRows(list, units) {
    const opt = (v, label, sel) => `<option value="${v}"${v === sel ? ' selected' : ''}>${esc(label)}</option>`;
    $('cardio-list').innerHTML = list.map((c, i) => {
      const t = CARDIO_TYPES[c.type] || CARDIO_TYPES.treadmill;
      const extra = t.tread
        ? `<div class="field"><label for="c-speed-${i}">Speed (${units === 'imperial' ? 'mph' : 'km/h'})</label><input id="c-speed-${i}" data-k="speed" type="number" min="1" max="25" step="0.1" value="${speedOut(c.speedKmh, units)}"></div>
           <div class="field"><label for="c-inc-${i}">Incline (%)</label><input id="c-inc-${i}" data-k="incline" type="number" min="0" max="15" step="0.5" value="${c.incline}"></div>`
        : `<div class="field span2c"><label for="c-lvl-${i}">Intensity</label><select id="c-lvl-${i}" data-k="level">${LEVELS.map((l, k) => opt(String(k), l, String(c.level ?? 1))).join('')}</select></div>`;
      return `<div class="cardio-row" data-i="${i}">
        <div class="field"><label for="c-day-${i}">Day</label><select id="c-day-${i}" data-k="day">${WEEK.map(d => opt(d, d, c.day)).join('')}</select></div>
        <div class="field span2c"><label for="c-type-${i}">Machine</label><select id="c-type-${i}" data-k="type">${Object.entries(CARDIO_TYPES).map(([k, v]) => opt(k, v.n, c.type)).join('')}</select></div>
        <div class="field"><label for="c-min-${i}">Minutes</label><input id="c-min-${i}" data-k="min" type="number" min="5" max="180" step="5" value="${c.min}"></div>
        ${extra}
        <div class="cardio-foot"><span class="c-est" id="c-est-${i}"></span><button type="button" class="btn small ghost c-del">Remove</button></div>
      </div>`;
    }).join('');
    $('cardio-empty').hidden = list.length > 0;
  }
  function readCardio(units) {
    return [...document.querySelectorAll('#cardio-list .cardio-row')].map(row => {
      const get = k => row.querySelector(`[data-k="${k}"]`);
      const f = (k, d) => { const el = get(k); const v = el ? parseFloat(el.value) : NaN; return Number.isFinite(v) ? v : d; };
      let speedKmh = f('speed', 5);
      if (get('speed') && units === 'imperial') speedKmh *= KMH_PER_MPH;
      return {
        day: get('day').value, type: get('type').value, min: Math.max(0, f('min', 30)),
        speedKmh: Math.min(30, Math.max(1, speedKmh)), incline: Math.min(20, Math.max(0, f('incline', 0))),
        level: get('level') ? +get('level').value : 1,
      };
    });
  }

  function buildEquipment(gymId, ticked) {
    const g = GYMS[gymId] || GYMS.realleader;
    const have = new Set(ticked || g.have);
    const title = key => key === 'free' ? 'Cables and free weights' : `${g.prefix ? g.prefix + ' machines' : 'Machines'} — ${key === 'upper' ? 'upper body' : 'lower body'}`;
    $('equip-list').innerHTML = EQUIPMENT.map(grp => `<div class="eq-group"><h4>${esc(title(grp.key))}</h4>${
      grp.items.map(([id, label]) => {
        const b = g.labels[id];
        return `<label class="eq-item"><input type="checkbox" id="eq-${id}" value="${id}"${have.has(id) ? ' checked' : ''}><span>${esc(b || label)}${b ? `<span class="opt"> — ${esc(label)}</span>` : ''}</span></label>`;
      }).join('')}</div>`).join('');
  }

  // ---------------------------------------------------------------- State
  function readState() {
    const units = $('units').value;
    const num = id => { const v = parseFloat($(id).value); return Number.isFinite(v) ? v : null; };
    let weightKg = num('weight') ?? 80;
    if (units === 'imperial') weightKg = weightKg * 0.45359237;
    const heightCm = units === 'imperial'
      ? ((num('height-ft') ?? 5) * 12 + (num('height-in') ?? 10)) * 2.54
      : (num('height-cm') ?? 178);
    const trainDays = WEEK.filter(d => $('day-' + d).checked);
    const steps = Math.min(30000, Math.max(500, num('steps') ?? 6500));
    return {
      cardio: readCardio(units),
      name: $('name').value.trim(),
      sex: $('sex').value, age: num('age') ?? 25, units, weightKg, heightCm,
      weightRaw: num('weight'), heightCmRaw: num('height-cm'), heightFt: num('height-ft'), heightIn: num('height-in'),
      bf: num('bf'), exp: $('exp').value, style: $('style').value, trainDays, days: trainDays.length, session: +$('session').value,
      double: $('double').value, pmSession: +$('pm-session').value,
      trainMin: (+$('session').value || 75) + ($('double').value !== 'off' ? (+$('pm-session').value || 45) : 0),
      steps, activity: stepFactor(steps), calib: $('calib').value, maint: num('maint'),
      scope: (document.querySelector('input[name="scope"]:checked') || {}).value || 'both',
      gym: $('gym').value, split: $('split').value,
      tech: [...document.querySelectorAll('#tech-list input:checked')].map(i => i.value), finisher: $('finisher').value,
      joints: [...document.querySelectorAll('#joint-list input:checked')].map(i => i.value),
      injury: [...document.querySelectorAll('#injury-list input:checked')].map(i => i.value),
      swaps: parseJson($('swaps').value, {}),
      cycle: $('cycle').value,
      adjust: Math.max(-500, Math.min(500, num('adjust') ?? 0)), adjustDate: $('adjust-date').value,
      goal: document.querySelector('input[name="goal"]:checked').value,
      rate: +$('rate').value, goalBf: num('goal-bf'),
      macro: (document.querySelector('input[name="macro"]:checked') || {}).value || 'bal',
      weak: [...document.querySelectorAll('#weak-list input:checked')].map(i => i.value),
      equip: [...document.querySelectorAll('#equip-list input:checked')].map(i => i.value),
    };
  }

  function writeState(s) {
    const set = (id, v) => { if (v !== undefined && v !== null && $(id)) $(id).value = v; };
    set('name', s.name || ''); set('sex', s.sex); set('age', s.age); set('units', s.units);
    set('weight', s.weightRaw); set('height-cm', s.heightCmRaw); set('height-ft', s.heightFt); set('height-in', s.heightIn);
    $('bf').value = s.bf ?? ''; set('exp', s.exp); set('style', s.style || 'std'); set('session', s.session);
    $('steps').value = s.steps ?? OLD_ACTIVITY_STEPS[String(s.activity)] ?? 6500; set('rate', s.rate); set('double', s.double || 'off'); set('pm-session', s.pmSession); $('goal-bf').value = s.goalBf ?? '';
    if (s.goal && $('goal-' + s.goal)) $('goal-' + s.goal).checked = true;
    document.querySelectorAll('#joint-list input').forEach(i => { i.checked = (s.joints || []).includes(i.value); });
    document.querySelectorAll('#injury-list input').forEach(i => { i.checked = (s.injury || []).includes(i.value); });
    $('swaps').value = JSON.stringify(s.swaps || {});
    $('cycle').value = s.cycle === 'on' ? 'on' : 'off';
    $('adjust').value = s.adjust ?? 0; $('adjust-date').value = s.adjustDate || '';
    const mc = $('macro-' + (s.macro || 'bal')); if (mc) mc.checked = true;
    document.querySelectorAll('#weak-list input').forEach(i => { i.checked = (s.weak || []).includes(i.value); });
    setTrainDays(Array.isArray(s.trainDays) && s.trainDays.length ? s.trainDays : (DEFAULT_DAYS[s.days] || DEFAULT_DAYS[4]));
    renderCardioRows(Array.isArray(s.cardio) ? s.cardio : [], s.units || 'metric');
    const gymId = GYMS[s.gym] ? s.gym : 'realleader';
    $('scope-' + ({ nutrition: 'nut', training: 'train' }[s.scope] || 'both')).checked = true;
    $('gym').value = gymId;
    $('calib').value = ['low', 'high', 'custom'].includes(s.calib) ? s.calib : 'std'; $('maint').value = s.maint ?? '';
    $('split').value = SPLIT_STYLES[s.split] ? s.split : 'auto';
    document.querySelectorAll('#tech-list input').forEach(i => { i.checked = (s.tech || []).includes(i.value); });
    $('finisher').value = ['two', 'all'].includes(s.finisher) ? s.finisher : 'off';
    let eq = Array.isArray(s.equip) ? s.equip.slice() : null;
    if (eq && !s.gym && eq.includes('pec_fly') && !eq.includes('rear_delt')) eq.push('rear_delt'); // saved before the rear-delt machine was split out
    buildEquipment(gymId, eq);
  }

  // ---------------------------------------------------------------- Nutrition
  function nutrition(p) {
    const kg = p.weightKg;
    const lbm = p.bf ? kg * (1 - p.bf / 100) : null;
    const mifflin = 10 * kg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'm' ? 5 : -161);
    const bmr = lbm ? 370 + 21.6 * lbm : mifflin;
    const method = lbm ? 'Katch–McArdle (uses your lean mass)' : 'Mifflin–St Jeor';
    // Maintenance = resting burn x a daily-living multiplier (from steps) + the net cost of lifting + cardio.
    // Lifting counts as about 3 METs above resting, roughly 3 kcal per kg per hour.
    const liftDay = p.days * Math.min(p.trainMin, 150) / 60 * 3 * kg / 7;
    const cardioWeek = p.cardio.reduce((a, c) => a + cardioInfo(c, kg).kcal, 0);
    const cardioDay = cardioWeek / 7;
    const own = p.calib === 'custom' && p.maint >= 1200 && p.maint <= 6000; // the lifter's own known maintenance
    const calib = p.calib === 'low' ? 0.93 : p.calib === 'high' ? 1.07 : 1;
    const tdee = own ? p.maint : (bmr * p.activity + liftDay + cardioDay) * calib;
    const factor = (tdee - cardioDay) / bmr;
    const calibName = own ? 'Your own number' : p.calib === 'low' ? '−7%' : p.calib === 'high' ? '+7%' : 'None';
    const exKcalDay = liftDay + cardioDay;
    const e = EXP_IDX[p.exp];
    const highBf = p.bf && ((p.sex === 'm' && p.bf > 25) || (p.sex === 'f' && p.bf > 33));
    const warnings = [];
    let target, ratePct, weeklyKg, label;

    if (p.goal === 'cut') {
      ratePct = -p.rate;
      weeklyKg = kg * p.rate / 100;
      target = tdee - weeklyKg * 7700 / 7;
      label = `Lose about ${p.rate}% of body weight per week`;
      if (lbm) {
        const floor = 30 * lbm + exKcalDay;
        if (target < floor) {
          if (floor - target > 50) warnings.push({ bad: false, t: 'Calories raised to protect your hormones and muscle', d: `Eating ${fmt(target)} kcal would leave less than 30 kcal per kg of lean mass after training (low energy availability). The target was raised to ${fmt(floor)} kcal, so fat loss will be a little slower.` });
          target = floor;
          weeklyKg = (tdee - target) * 7 / 7700;
          ratePct = -(weeklyKg / kg * 100);
          label = `Lose about ${(weeklyKg / kg * 100).toFixed(2)}% of body weight per week (held back by the minimum-intake floor)`;
        }
      }
      if (p.rate >= 1.25) {
        warnings.push({ bad: false, t: 'Aggressive cut: keep it short', d: 'Losing 1.25% of body weight a week works best for 4 to 6 weeks at a time and when you have body fat to spare. Expect more hunger, flatter workouts and a higher risk of losing muscle. Keep protein high, keep lifting heavy, and take a 1-week break at maintenance after each block.' });
        if (p.bf && ((p.sex === 'm' && p.bf < 15) || (p.sex === 'f' && p.bf < 24))) warnings.push({ bad: true, t: 'Aggressive cut at low body fat', d: 'At your body fat this speed puts muscle at real risk. Use Standard (0.75%) or Fast (1%) instead.' });
        if (!lbm) warnings.push({ bad: false, t: 'Add your body fat %', d: 'Without it the app cannot protect a minimum energy intake, so check that the calories above are not too low for you.' });
      } else if (p.rate >= 1 && p.bf && ((p.sex === 'm' && p.bf < 12) || (p.sex === 'f' && p.bf < 20))) {
        warnings.push({ bad: true, t: 'Fast cut at low body fat', d: 'When you are already lean, 1%/week risks losing muscle. 0.5–0.75%/week keeps more of it.' });
      }
    } else if (p.goal === 'bulk') {
      const surplus = [0.15, 0.10, 0.06][e];
      target = tdee * (1 + surplus);
      ratePct = [0.5, 0.35, 0.2][e];
      weeklyKg = kg * ratePct / 100;
      label = `Gain about ${ratePct}% of body weight per week`;
      if (highBf) warnings.push({ bad: true, t: 'Consider cutting or maingaining first', d: 'At your body-fat level, a bulk adds mostly fat and lowers insulin sensitivity. A cut or maingain will improve how you look and how you gain later.' });
    } else {
      target = tdee + [150, 100, 75][e];
      ratePct = [0.25, 0.15, 0.1][e];
      weeklyKg = kg * ratePct / 100;
      label = 'Slow gain — muscle with very little fat';
    }
    const adj = Math.max(-500, Math.min(500, p.adjust || 0));
    if (adj) {
      target += adj;
      warnings.push({ bad: false, t: 'Progress adjustment', d: `Your target includes ${adj > 0 ? '+' : '−'}${Math.abs(adj)} kcal a day from your weight log. Reset it on the Progress tab.` });
    }
    const absFloor = p.sex === 'm' ? 1500 : 1200;
    if (target < absFloor) { target = absFloor; warnings.push({ bad: true, t: 'Very low intake', d: `Calories were set to the minimum of ${absFloor} kcal. Talk to a doctor or dietitian before eating less.` }); }
    target = Math.round(target / 10) * 10;

    const style = MACRO_STYLES[p.macro] ? p.macro : 'bal';
    let protein;
    if (p.goal === 'cut') protein = lbm ? 2.6 * lbm : (highBf ? 1.8 : 2.2) * kg;
    else if (lbm && highBf) protein = 2.4 * lbm;
    else protein = (p.goal === 'bulk' ? 1.8 : 2.0) * kg;
    protein = r5(Math.min(protein * MACRO_STYLES[style].prot, 3.0 * kg));

    const minFat = (p.goal === 'cut' ? 0.5 : 0.7) * kg;
    let fat, carbs;
    if (style === 'lc' || style === 'keto') {
      carbs = style === 'keto' ? 30 : 1.5 * kg;
      fat = (target - protein * 4 - carbs * 4) / 9;
      if (fat < minFat) { fat = minFat; carbs = (target - protein * 4 - fat * 9) / 4; }
    } else {
      const fatCal = style === 'hc' ? 0.15 : (p.goal === 'cut' ? 0.22 : 0.27);
      fat = Math.max(minFat, fatCal * target / 9);
      carbs = (target - protein * 4 - fat * 9) / 4;
      if (carbs < 1.5 * kg) { fat = minFat; carbs = (target - protein * 4 - fat * 9) / 4; }
    }
    fat = r5(fat); carbs = Math.max(0, r5(carbs));
    if (style === 'keto') warnings.push({ bad: false, t: 'Keto and heavy lifting', d: 'Evidence for muscle gain on very low carbs is limited, and high-volume sessions often feel flat for the first 2 to 4 weeks. Keep sodium, potassium and magnesium up. If training suffers, switch to Low carb and eat some carbs around your session.' });

    const ea = lbm ? (target - exKcalDay) / lbm : null;
    let cutPlan = null;
    if (p.goal === 'cut' && lbm && p.goalBf && p.goalBf < p.bf) {
      const goalW = lbm / (1 - p.goalBf / 100);
      const toLose = kg - goalW;
      const weeks = toLose / Math.max(weeklyKg, 0.05);
      const breaks = Math.floor(weeks / (p.rate >= 1.25 ? 4 : 6));
      cutPlan = { goalW, toLose, weeks: Math.ceil(weeks), breaks, total: Math.ceil(weeks) + breaks };
      if (cutPlan.total > 20) warnings.push({ bad: false, t: 'Long cut ahead', d: 'Split it into blocks of 12–16 weeks with 4–8 weeks at maintenance in between.' });
    }
    let after = null;
    if (p.goal === 'cut') {
      const wAfter = cutPlan ? cutPlan.goalW : kg;
      const r10 = x => Math.round(x / 10) * 10;
      after = { wAfter, rows: [
        { name: 'Maintain', kcal: r10(tdee), rate: 0, protein: r5(2.0 * wAfter) },
        { name: 'Maingain', kcal: r10(tdee + [150, 100, 75][e]), rate: [0.25, 0.15, 0.1][e], protein: r5(2.0 * wAfter), goal: 'main' },
        { name: 'Lean bulk', kcal: r10(tdee * (1 + [0.15, 0.10, 0.06][e])), rate: [0.5, 0.35, 0.2][e], protein: r5(1.8 * wAfter), goal: 'bulk' },
      ] };
    }
    let cycle = null;
    if (p.cycle === 'on' && style !== 'keto' && p.days >= 1 && p.days <= 6) {
      const minRest = Math.max(absFloor, protein * 4 + fat * 9);
      const X = Math.min(Math.max(150, Math.min(450, 0.15 * target)), (target - minRest) * 7 / p.days); // extra kcal on a lifting day vs a rest day
      if (X >= 50) {
        const trainK = target + X * (7 - p.days) / 7, restK = target - X * p.days / 7;
        const carbsOf = k => Math.max(0, r5((k - protein * 4 - fat * 9) / 4));
        cycle = { days: p.days, train: { kcal: Math.round(trainK / 10) * 10, carbs: carbsOf(trainK) }, rest: { kcal: Math.round(restK / 10) * 10, carbs: carbsOf(restK) } };
      }
    }
    const meals = 4;
    return { kg, lbm, bmr, method, factor, calibName, tdee, cardioDay, cardioWeek, target, protein, fat, carbs, ratePct, weeklyKg, label, warnings, ea,
      styleName: MACRO_STYLES[style].n, after, cycle, fibre: r0(target * 14 / 1000), perMeal: r5(Math.min(protein / meals, Math.max(0.4 * kg, 25))), meals, cutPlan,
      waterRest: 0.035 * kg, waterTrain: 0.035 * kg + 0.75 * p.trainMin / 60 };
  }

  // ---------------------------------------------------------------- Training plan
  function weeklySets(p) {
    const e = EXP_IDX[p.exp];
    const weak = new Set(p.weak.map(weakMuscle));
    const share = x => weak.size > FULL_BONUS_UP_TO ? Math.max(2, Math.round(x * FULL_BONUS_UP_TO / weak.size)) : x;
    const out = {};
    const spec = p.split === 'spec' && specSplit(p);
    for (const [m] of MUSCLES) {
      let s = BASE_SETS[m][e];
      if (weak.has(m)) { s = WEAK_FLOOR[m] ? share(WEAK_FLOOR[m][e]) : s + share(WEAK_BONUS[e]); if (spec) s = Math.min(24, s + share(SPEC_EXTRA[e])); }
      else if (p.goal === 'cut' && s > 0) s = Math.max(2, Math.round(s * 0.85));
      out[m] = s;
    }
    return { sets: out, weak };
  }

  const SMALL = new Set(['frontDelts', 'sideDelts', 'rearDelts', 'biceps', 'triceps', 'calves', 'abs', 'tibialis', 'forearms', 'brachialis', 'obliques', 'teresMinor', 'lowerTraps']);

  function buildPlan(p) {
    const { sets, weak } = weeklySets(p);
    const style = SPLIT_STYLES[p.split] || SPLIT_STYLES.auto;
    const custom = style.build ? style.build(p) : (style.plans && style.plans[p.days]);
    const split = custom || SPLITS[p.days];
    const mode = p.double || 'off'; // off | split | small
    // a session length of 0 means "no limit": nothing is trimmed for time
    const amLim = p.session > 0 ? p.session : Infinity, pmLim = p.pmSession > 0 ? p.pmSession : Infinity;
    const sb = p.style === 'sb'; // science-based: 2 all-out sets per exercise
    const setMin = sb ? 2.8 : 2.4; // minutes per set incl. rest
    const latEmph = p.weak.includes('lowerLats');
    const quadEmph = [['outerQuad', 'oq'], ['tearDrop', 'td']].filter(([w]) => p.weak.includes(w)).map(([, f]) => f);
    const upperEmph = p.weak.includes('upperChest'), lowerEmph = p.weak.includes('lowerChest');
    const have = new Set(p.equip);
    const joints = new Set(p.joints || []), injury = new Set(p.injury || []);
    const swaps = p.swaps || {};
    const usable = id => EX[id].eq.every(q => have.has(q)) && !(EX[id].j || []).some(t => joints.has(t)) && !(EX[id].ij || []).some(t => injury.has(t));
    const sessions = split.days.map(([name], i) => ({ name, day: p.trainDays[i], muscles: {} }));
    // useful hard sets per muscle per session; splitting a day in two allows a little more per day
    const cap = m => (weak.has(m) ? 8 : 6) + (mode === 'split' ? 3 : 0);
    // never trim a muscle below this many hard sets per week (maintenance-level volume)
    const WEEK_MIN = { chest: 6, lats: 6, upperBack: 6, traps: 0, quads: 6, hamstrings: 6, glutes: 4, frontDelts: 0, sideDelts: 6, rearDelts: 4, triceps: 4, biceps: 4, calves: 4, abs: 2 };
    const lost = [];

    // 1) spread each muscle's weekly sets across the days it appears
    for (const [m] of MUSCLES) {
      const total = sets[m];
      if (!total) continue;
      const where = split.days.map((d, i) => d[2].includes(m) || d[2].includes(PARENT[m]) ? i : -1).filter(i => i >= 0);
      if (!where.length) continue;
      const n = Math.min(where.length, Math.max(1, Math.floor(total / 2)));
      const chosen = [...new Set(Array.from({ length: n }, (_, i) => where[Math.round(i * where.length / n)] ?? where[where.length - 1]))];
      chosen.forEach((si, i) => {
        let s = Math.floor(total / chosen.length) + (i < total % chosen.length ? 1 : 0);
        if (s > cap(m)) { lost.push(m); s = cap(m); }
        sessions[si].muscles[m] = s;
      });
    }

    // 2) trim non-priority sets until every session fits its time limit
    //    off: one session per day · small: small muscles move to an evening session · split: the day's volume is shared by two sessions
    const partOf = m => (mode === 'small' && SMALL.has(m)) ? 'pm' : 'am';
    const units = [];
    for (const sess of sessions) {
      if (mode === 'split') units.push({ sess, part: 'all', limit: amLim + pmLim, warm: 16 });
      else {
        units.push({ sess, part: 'am', limit: amLim, warm: 8 });
        if (mode === 'small') units.push({ sess, part: 'pm', limit: pmLim, warm: 5 });
      }
    }
    const inUnit = (u, m) => u.part === 'all' || partOf(m) === u.part;
    const unitSets = u => Object.entries(u.sess.muscles).filter(([m]) => inUnit(u, m)).reduce((a, [, s]) => a + s, 0);
    const unitMin = u => unitSets(u) ? u.warm + unitSets(u) * setMin : 0;
    let trimmed = false;
    const weekTotal = m => sessions.reduce((a, s) => a + (s.muscles[m] || 0), 0);
    const stuck = new Set();
    for (let guard = 0; guard < 600; guard++) {
      // always work on the session that is furthest over its limit
      const u = units.filter(x => !stuck.has(x) && unitMin(x) > x.limit).sort((a, b) => (unitMin(b) - b.limit) - (unitMin(a) - a.limit))[0];
      if (!u) break;
      // drop one set (or a whole 2-set slot) from the non-priority muscle furthest above its weekly minimum
      const cands = Object.entries(u.sess.muscles)
        .filter(([m, s]) => inUnit(u, m) && !weak.has(m) && s > 0)
        .map(([m, s]) => ({ m, s, cut: s > 2 ? 1 : s, room: weekTotal(m) - WEEK_MIN[m] }))
        .filter(c => c.room >= c.cut)
        .sort((a, b) => b.room - a.room || b.s - a.s);
      if (!cands.length) { stuck.add(u); continue; }
      const c = cands[0];
      u.sess.muscles[c.m] -= c.cut;
      if (!u.sess.muscles[c.m]) delete u.sess.muscles[c.m];
      trimmed = true;
    }

    // 3) pick exercises
    const occ = {};
    let techCounter = 0;
    const techSel = new Set(p.tech || []);
    const missing = new Set();
    const fewEx = new Set();
    for (const [si, sess] of sessions.entries()) {
      const used = new Set();
      const items = [];
      for (const [m, s] of Object.entries(sess.muscles)) {
        if (!s) continue;
        const o = occ[m] = (occ[m] ?? -1) + 1;
        let parts;
        if (sb) {
          // even number of sets, 2 per exercise (round priority muscles up, others down)
          const even = s % 2 ? (weak.has(m) ? s + 1 : Math.max(2, s - 1)) : s;
          parts = Array(even / 2).fill(2);
        } else {
          parts = s <= 4 ? [s] : s <= 8 ? [Math.ceil(s / 2), Math.floor(s / 2)] : [Math.ceil(s / 3), Math.ceil((s - Math.ceil(s / 3)) / 2), s - Math.ceil(s / 3) - Math.ceil((s - Math.ceil(s / 3)) / 2)];
        }
        const roles = ['p', 's', 'p2'];
        parts.forEach((ps, j) => {
          const L = LISTS[m];
          let list;
          if (sb) { const k = j >> 1; list = j % 2 === 0 ? [...L.p.slice(k), ...L.p, ...L.s] : [...L.s.slice(k), ...L.s, ...L.p]; }
          else list = roles[j] === 's' ? [...L.s, ...L.p] : roles[j] === 'p2' ? [...L.p.slice(1), ...L.s] : [...L.p, ...L.s];
          list = [...new Set(list)].filter(usable);
          if (m === 'chest' && (upperEmph || lowerEmph)) {
            // put the picked part first; with both picked, take turns between upper and lower
            const up = upperEmph ? list.filter(id => EX[id].up) : [], lo = lowerEmph ? list.filter(id => EX[id].lo) : [];
            const front = [];
            for (let i = 0; i < Math.max(up.length, lo.length); i++) front.push(...[up[i], lo[i]].filter(Boolean));
            list = [...front, ...list.filter(id => !front.includes(id))];
          }
          if (m === 'lats' && latEmph) list.sort((a, b) => (EX[b].ll || 0) - (EX[a].ll || 0));
          if (m === 'quads' && quadEmph.length) {
            // best moves for the picked part first; with both picked, take turns
            const ranked = quadEmph.map(f => list.filter(id => EX[id][f]).sort((a, b) => EX[b][f] - EX[a][f]));
            const front = [];
            for (let i = 0; i < list.length; i++) ranked.forEach(r => { if (r[i] && !front.includes(r[i])) front.push(r[i]); });
            list = [...front, ...list.filter(id => !front.includes(id))];
          }
          const free = list.filter(id => !used.has(id));
          if (!free.length) {
            if (!list.length) { missing.add(m); return; }
            if (sb) { fewEx.add(m); return; } // science-based keeps exactly 2 sets per exercise: drop the extra sets
            const last = [...items].reverse().find(x => x.m === m); // ran out of different exercises: add the sets to the last one
            if (last) last.sets += ps;
            return;
          }
          const key = `${si}|${m}|${j}`;
          let pick = free[o % Math.min(2, free.length)];
          if (swaps[key] && free.includes(swaps[key])) pick = swaps[key]; // the lifter swapped this exercise
          used.add(pick);
          items.push({ m, id: pick, sets: ps, weak: weak.has(m), j, key });
        });
      }
      items.sort((a, b) =>
        (b.weak - a.weak) || ((a.weak && b.weak) ? 0 : (EX[a.id].k === 'c' ? 0 : 1) - (EX[b.id].k === 'c' ? 0 : 1)) || (ORDER[a.m] - ORDER[b.m]) || (a.j - b.j));

      // other exercises this slot could be swapped for, starting with the next one in the ranking
      for (const it of items) {
        const L = LISTS[it.m];
        const full = [...new Set([...L.p, ...L.s])].filter(usable);
        const others = new Set(items.filter(x => x !== it).map(x => x.id));
        const cand = full.filter(id => id !== it.id && !others.has(id));
        const at = full.indexOf(it.id);
        it.alts = [...cand.filter(id => full.indexOf(id) > at), ...cand.filter(id => full.indexOf(id) < at)];
      }

      // intensity techniques: up to 2 isolation exercises per session (priority muscles first), rotating through the chosen techniques
      if (techSel.size) {
        const order = ['drop', 'myo', 'partial'].filter(t => techSel.has(t));
        let n = 0;
        for (const it of items.filter(x => EX[x.id].k === 'i').sort((x, y) => y.weak - x.weak)) {
          if (n >= 2) break;
          const ex = EX[it.id];
          const ok = order.filter(t => t !== 'drop' || (ex.eq.length && !ex.eq.includes('db') && !ex.eq.includes('smith'))); // weights are easy to drop on machines and cables only
          if (!ok.length) continue;
          it.tech = ok[techCounter % ok.length]; techCounter++; n++;
        }
      }

      // 4) morning / evening
      sess.am = []; sess.pm = [];
      if (mode === 'small') items.forEach(it => sess[partOf(it.m)].push(it));
      else if (mode === 'split') {
        const total = items.reduce((a, b) => a + b.sets, 0);
        const target = total * (isFinite(amLim) && isFinite(pmLim) ? amLim / (amLim + pmLim) : 0.5);
        let amSets = 0, toPm = false;
        for (const it of items) {
          if (!toPm && (amSets === 0 || amSets + it.sets <= target + 1)) { sess.am.push(it); amSets += it.sets; }
          else { toPm = true; sess.pm.push(it); }
        }
      } else sess.am = items;
      const setsOf = arr => arr.reduce((a, b) => a + b.sets, 0);
      sess.items = items;
      sess.amSets = setsOf(sess.am); sess.pmSets = setsOf(sess.pm);
      sess.amMin = sess.amSets ? Math.round(8 + sess.amSets * setMin) : 0;
      sess.pmMin = sess.pmSets ? Math.round((mode === 'small' ? 5 : 8) + sess.pmSets * setMin) : 0;
      sess.totalSets = sess.amSets + sess.pmSets;
      sess.minutes = sess.amMin + sess.pmMin;
    }
    // optional 15-minute finisher: biceps + triceps superset, then calves + abs superset
    let finSkipped = false;
    if (p.finisher && p.finisher !== 'off') {
      if (mode === 'small') finSkipped = true; // the evening session already trains the small muscles
      else {
        const n = sessions.length;
        const which = new Set(p.finisher === 'all' ? sessions.map((_, i) => i) : [0, Math.min(n - 1, Math.round(n / 2))]);
        let fk = 0;
        [...which].sort((x, y) => x - y).forEach(si => {
          const sess = sessions[si];
          const inSession = new Set(sess.items.map(x => x.id));
          const pick = (m, k) => {
            const L = LISTS[m];
            const list = [...new Set([...L.p, ...L.s])].filter(usable);
            const free = list.filter(id => !inSession.has(id));
            const pool = free.length ? free : list;
            return pool.length ? pool[k % pool.length] : null;
          };
          const items = [];
          [['biceps', 'A1'], ['triceps', 'A2'], ['calves', 'B1'], ['abs', 'B2']].forEach(([m, label]) => {
            const id = pick(m, fk);
            if (id) items.push({ m, id, label, sets: (label[0] === 'A' ? 3 : 2) + (weak.has(m) ? 1 : 0) }); // about 15 minutes with the supersets
          });
          fk++;
          if (items.length) { const sets = items.reduce((x, y) => x + y.sets, 0); sess.finisher = { items, sets, min: Math.round(2 + 1.3 * sets) }; }
        });
      }
    }
    const finalSets = {};
    for (const sess of sessions) {
      for (const it of sess.items) finalSets[it.m] = (finalSets[it.m] || 0) + it.sets;
      if (sess.finisher) for (const it of sess.finisher.items) finalSets[it.m] = (finalSets[it.m] || 0) + it.sets;
    }
    const overTime = [];
    for (const sess of sessions) {
      if (mode === 'split') { if (sess.minutes > amLim + pmLim + 2) overTime.push(sess.name); }
      else {
        if (sess.amMin > amLim + 2) overTime.push(sess.name);
        if (sess.pmMin > pmLim + 2) overTime.push(sess.name + ' (evening)');
      }
    }
    return { split, splitFallback: p.split !== 'auto' && !custom, finSkipped, mode, sessions, finalSets, weak, trimmed, overTime, fewEx: [...fewEx], lost: [...new Set(lost)], missing: [...missing] };
  }

  // ---------------------------------------------------------------- Render
  function wUnit(p, kg, digits = 1) {
    return p.units === 'imperial' ? `${(kg / 0.45359237).toFixed(digits)} lb` : `${kg.toFixed(digits)} kg`;
  }

  function renderNutrition(p, n) {
    const who = p.name ? `${esc(p.name)}'s` : 'Your';
    const goalName = { cut: 'Cut', main: 'Maingain', bulk: 'Bulk' }[p.goal];
    const pk = n.protein * 4, ck = n.carbs * 4, fk = n.fat * 9, tot = pk + ck + fk || 1;
    const sign = n.ratePct < 0 ? '−' : '+';
    const warn = n.warnings.map(w => `<div class="callout${w.bad ? ' bad' : ''}"><b>${esc(w.t)}</b>${esc(w.d)}</div>`).join('');
    const cut = n.cutPlan ? `
      <div class="callout"><b>How long to cut</b>
        Goal weight at ${p.goalBf}% body fat ≈ <b style="display:inline">${wUnit(p, n.cutPlan.goalW)}</b> (lose ≈ ${wUnit(p, n.cutPlan.toLose)}).
        At this rate that takes about <b style="display:inline">${n.cutPlan.weeks} weeks</b>${n.cutPlan.breaks ? `, plus ${n.cutPlan.breaks} one-week diet break${n.cutPlan.breaks > 1 ? 's' : ''} at maintenance = <b style="display:inline">${n.cutPlan.total} weeks</b> total` : ''}.
      </div>` : '';
    const cycleBlock = n.cycle ? `
      <div>
        <h3>Lifting days vs rest days</h3>
        <p class="hint" style="margin:2px 0 10px">Protein and fat stay the same every day; carbs move with training. Your weekly average is still ${fmt(n.target)} kcal a day. Cardio-only days count as rest days.</p>
        <div class="tbl-wrap"><table>
          <thead><tr><th>Day type</th><th>Calories</th><th>Protein</th><th>Carbs</th><th>Fat</th></tr></thead>
          <tbody>
            <tr><td>Lifting day (${n.cycle.days} per week)</td><td class="num">${fmt(n.cycle.train.kcal)} kcal</td><td class="num">${n.protein} g</td><td class="num">${n.cycle.train.carbs} g</td><td class="num">${n.fat} g</td></tr>
            <tr><td>Rest day (${7 - n.cycle.days} per week)</td><td class="num">${fmt(n.cycle.rest.kcal)} kcal</td><td class="num">${n.protein} g</td><td class="num">${n.cycle.rest.carbs} g</td><td class="num">${n.fat} g</td></tr>
          </tbody></table></div>
      </div>` : (p.cycle === 'on' ? '<div class="callout"><b>Calorie cycling is off for this plan</b>Keto, or too little room above the minimum safe intake, means every day uses the same calories.</div>' : '');
    const afterBlock = n.after ? `
      <div>
        <h3>After the cut</h3>
        <p class="hint" style="margin:2px 0 10px">Calories below assume the same training and activity as now. Your lean mass should be about the same, so maintenance stays close to today's number; re-check it with your weekly average weight.</p>
        <div class="tbl-wrap"><table>
          <thead><tr><th>Next phase</th><th>Calories</th><th>Weight / week</th><th>Protein</th><th></th></tr></thead>
          <tbody>${n.after.rows.map(r => `<tr><td>${r.name}</td><td class="num">${fmt(r.kcal)} kcal</td><td class="num">${r.rate ? '+' + wUnit(p, n.after.wAfter * r.rate / 100, 2) : 'steady'}</td><td class="num">≈ ${r.protein} g</td><td>${r.goal ? `<button type="button" class="btn small ghost" data-set-goal="${r.goal}">Use this</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
        <ul class="tight">
          <li>Step calories up over 1 to 2 weeks (about 100–200 kcal a week, mostly carbs) instead of jumping straight to the new number.</li>
          <li>Hold maintenance for 2 to 4 weeks first if you feel run down, then move to Maingain or a Lean bulk.</li>
          ${p.scope === 'nutrition' ? '' : `<li>Keep training: switch the goal above and the plan gives every muscle its full weekly sets back (cut plans trim non-priority muscles by about 15%). Start a fresh 6-week block at about 3 RIR with last block's weights, then keep using double progression and add weight whenever you reach the top of the rep range.</li>`}
          <li>Strength should climb as calories return. If weight rises faster than the rate above, remove 100–150 kcal.</li>
        </ul>
      </div>` : '';
    return `
      <div class="split-head"><h2>${who} ${goalName} targets</h2><p>${esc(n.label)}</p></div>
      <div class="kpis">
        <div class="kpi" style="--c:var(--ink)"><div class="k">Calories / day</div><div class="v">${fmt(n.target)}</div><div class="u">kcal · maintenance ≈ ${fmt(n.tdee)}</div></div>
        <div class="kpi" style="--c:var(--red)"><div class="k">Protein</div><div class="v">${n.protein}<span class="u"> g</span></div><div class="u">${(n.protein / n.kg).toFixed(1)} g/kg body weight</div></div>
        <div class="kpi" style="--c:var(--accent)"><div class="k">Carbs</div><div class="v">${n.carbs}<span class="u"> g</span></div><div class="u">${(n.carbs / n.kg).toFixed(1)} g/kg</div></div>
        <div class="kpi" style="--c:var(--yellow)"><div class="k">Fat</div><div class="v">${n.fat}<span class="u"> g</span></div><div class="u">${(n.fat / n.kg).toFixed(1)} g/kg</div></div>
      </div>
      <div>
        <div class="macrobar" role="img" aria-label="Calories from protein ${r0(pk / tot * 100)}%, carbs ${r0(ck / tot * 100)}%, fat ${r0(fk / tot * 100)}%">
          <div style="width:${pk / tot * 100}%;background:var(--red)"></div><div style="width:${ck / tot * 100}%;background:var(--accent)"></div><div style="width:${fk / tot * 100}%;background:var(--yellow)"></div>
        </div>
        <div class="legend" style="margin-top:6px"><span><i style="background:var(--red)"></i>Protein ${r0(pk / tot * 100)}%</span><span><i style="background:var(--accent)"></i>Carbs ${r0(ck / tot * 100)}%</span><span><i style="background:var(--yellow)"></i>Fat ${r0(fk / tot * 100)}%</span></div>
      </div>
      ${warn}${cut}${cycleBlock}
      <div class="cols">
        <div class="tbl-wrap"><table>
          <thead><tr><th>Daily target</th><th>Amount</th></tr></thead>
          <tbody>
            <tr><td>Expected change</td><td class="num">${sign}${wUnit(p, Math.abs(n.weeklyKg), 2)} / week (${sign}${Math.abs(n.ratePct).toFixed(2)}%)</td></tr>
            <tr><td>Protein per meal (${n.meals} meals)</td><td class="num">≈ ${n.perMeal} g</td></tr>
            <tr><td>Fibre</td><td class="num">${n.fibre} g</td></tr>
            <tr><td>Water — rest / training day</td><td class="num">${n.waterRest.toFixed(1)} / ${n.waterTrain.toFixed(1)} L</td></tr>
            <tr><td>Sodium</td><td class="num">≈ 2.3 g + 0.5–1 g per hour of heavy sweat</td></tr>
            <tr><td>Potassium</td><td class="num">${p.sex === 'm' ? '3.4' : '2.6'} g+ (fruit, veg, potatoes)</td></tr>
            <tr><td>Creatine monohydrate</td><td class="num">3–5 g every day</td></tr>
          </tbody></table></div>
        <div class="tbl-wrap"><table>
          <thead><tr><th>How it was calculated</th><th></th></tr></thead>
          <tbody>
            <tr><td>Resting burn (BMR)</td><td class="num">${fmt(n.bmr)} kcal</td></tr>
            <tr><td>Formula</td><td>${esc(n.method)}</td></tr>
            <tr><td>Macro style</td><td>${esc(n.styleName)}</td></tr>
            <tr><td>Daily steps</td><td class="num">${fmt(p.steps)}</td></tr>
            <tr><td>Estimate adjustment</td><td class="num">${esc(n.calibName)}</td></tr>
            <tr><td>Activity multiplier</td><td class="num">× ${n.factor.toFixed(2)}</td></tr>
            ${n.cardioWeek ? `<tr><td>Cardio (${fmt(n.cardioWeek)} kcal/week)</td><td class="num">+ ${fmt(n.cardioDay)} kcal/day</td></tr>` : ''}
            <tr><td>Maintenance (TDEE)</td><td class="num">${fmt(n.tdee)} kcal</td></tr>
            ${n.lbm ? `<tr><td>Lean body mass</td><td class="num">${wUnit(p, n.lbm)}</td></tr>` : ''}
            ${n.ea ? `<tr><td>Energy availability</td><td class="num">${n.ea.toFixed(0)} kcal/kg lean${n.ea < 30 ? ' — low' : ''}</td></tr>` : ''}
          </tbody></table></div>
      </div>
      <div class="cols">
        <div><h3>Weekly check-in</h3><ul class="tight">
          <li>Weigh every morning after the toilet; compare <b>weekly averages</b>, not single days.</li>
          <li>${p.goal === 'cut' ? 'Losing slower than target for 2 weeks → cut 100–150 kcal (mostly carbs/fat) or add 2,000 steps.' : 'Gaining slower than target for 2–3 weeks → add 100–150 kcal.'}</li>
          <li>${p.goal === 'cut' ? 'Losing faster than target or strength dropping → add 100–150 kcal.' : 'Gaining faster than target or waist growing quickly → remove 100–150 kcal.'}</li>
          <li>Measure your waist at the navel weekly and take photos monthly.</li>
          <li>Not sure about your maintenance? Eat your target for 2 to 3 weeks and compare your weekly average weight. Gaining means your real maintenance is lower: use the Calorie estimate setting.</li>
        </ul></div>
        <div><h3>Habits that matter</h3><ul class="tight">
          <li>Sleep 7–9 hours; no caffeine within ~9 h of bed (13 h for a big pre-workout).</li>
          <li>${p.goal === 'cut' ? `8,000–12,000 steps a day; take a 1-week diet break at maintenance every ${p.rate >= 1.25 ? '4' : '6–8'} weeks.` : '7,000–10,000 steps a day plus 1–2 short, easy cardio sessions per week.'}</li>
          <li>Eat protein and vegetables first in a meal; a 10-minute walk after big meals helps blood sugar.</li>
          <li>Keep alcohol low — it blunts muscle building and sleep.</li>
        </ul></div>
      </div>
      ${afterBlock}`;
  }

  function renderTraining(p, plan) {
    if (!plan) return `<div class="callout bad"><b>Pick at least 2 training days</b>Choose your lifting days in the Training section (2 to 6 days).</div>`;
    const e = EXP_IDX[p.exp];
    const sb = p.style === 'sb';
    const rir = sb ? { c: ['1–2', '0–1', '0–1'][e], i: ['0–1', '0', '0'][e] } : { c: ['2–3', '1–2', '1–2'][e], i: ['1–2', '0–1', '0–1'][e] };
    const rest = sb ? { c: '3–4 min', i: '2–3 min' } : { c: '2–3 min', i: '1–2 min' };
    const maxSets = Math.max(...Object.values(plan.finalSets), 1);
    const weakNames = p.weak.map(weakLabel);
    const notes = [];
    if (p.session === 0 || (p.double !== 'off' && p.pmSession === 0)) {
      const mins = plan.sessions.map(s => s.minutes);
      const longest = Math.max(...mins), avg = Math.round(mins.reduce((x, y) => x + y, 0) / mins.length);
      notes.push({ soft: true, t: 'No time limit', d: `Nothing is trimmed for time. Sessions average about ${avg} min, the longest about ${longest} min.${longest > 120 ? ' Sessions over about 2 hours usually mean the late sets are done tired; consider another training day, fewer priorities, or splitting the day into two sessions.' : ''}` });
    }
    if (p.tech && p.tech.length) notes.push({ soft: true, t: 'Intensity techniques', d: 'Marked last sets go closer to failure than normal. They count as the last set of that exercise and add about 1 to 2 minutes each. Use them in weeks 3 to 5 of the block, skip them in the deload week, and stop if your joints complain.' });
    if (plan.finSkipped) notes.push({ soft: true, t: 'Finisher not added', d: 'The evening session already trains arms, calves and abs, so no finisher was added.' });
    else if (p.finisher && p.finisher !== 'off') notes.push({ soft: true, t: 'Finisher', d: 'A short superset circuit after the main session: biceps with triceps, then calves with abs. Do each pair back to back, then rest. Its sets count toward your weekly totals; skip it on days you are short of time or recovery.' });
    if (plan.splitFallback) notes.push({ soft: true, t: 'Split not available with these choices', d: `${(SPLIT_STYLES[p.split] || {}).name} needs 3 to 6 lifting days${p.split === 'spec' ? ' and at least one priority muscle' : ''}, so the recommended split was used instead.` });
    if (plan.weak.size > 4) notes.push({ soft: true, t: 'Lots of priorities', d: 'Priority muscles are never trimmed, so sessions get long. Above 6 priorities the extra sets are shared between them, so each one gets less. Picking 2 to 4 brings them up fastest.' });
    if (p.goal === 'cut') notes.push({ soft: true, t: 'Cut volume', d: 'While you cut, muscles that are not priorities get about 15% fewer weekly sets. Priority muscles keep full volume. Switch the goal to Maingain or Bulk to get full volume back.' });
    if (plan.trimmed) notes.push({ soft: true, t: 'Some sets were trimmed to fit your session length', d: 'Non-priority muscles lost a few sets. Choose a longer session or more days to train everything at full volume.' });
    if (plan.overTime.length) notes.push({ soft: true, t: 'Some sessions run over your time limit', d: `${plan.overTime.join(', ')} keep minimum volume for every muscle, so they run a bit long. Pick fewer priorities, a longer session, or more days.` });
    if (plan.lost.length) notes.push({ t: 'Per-session cap reached', d: `${plan.lost.map(m => MUSCLE_LABEL[m]).join(', ')} hit the limit of about 8 useful sets per session, so the extra sets were dropped. More training days would spread them out.` });
    if (plan.fewEx.length) notes.push({ soft: true, t: 'Not enough different exercises', d: `${plan.fewEx.map(m => MUSCLE_LABEL[m]).join(', ')} ran out of different exercises with your ticked equipment, so a few sets were left out to keep 2 sets per exercise. Tick more machines or cables to get the full volume.` });
    if (plan.missing.length) notes.push({ t: 'Missing equipment', d: `No exercise is left for: ${plan.missing.map(m => MUSCLE_LABEL[m]).join(', ')}. Tick dumbbells/bench or a matching machine, or switch off a joint filter.` });
    if (p.injury && p.injury.length) notes.push({ soft: true, t: `Training around: ${p.injury.map(j => INJURY_NAME[j]).join(', ')}`, d: 'Exercises that clearly load these areas were removed while they recover, and the other muscles keep their normal work. Keep moving anything that is pain-free. This is not medical advice: get a physio or doctor to look at a real injury, and add the exercises back when they clear you.' });
    if (p.joints && p.joints.length) notes.push({ soft: true, t: `Joint-friendly mode: ${p.joints.map(j => JOINT_NAME[j]).join(', ')}`, d: 'Exercises that commonly aggravate these joints were skipped. This is a convenience filter, not medical advice: use a pain-free range, stop anything that hurts, and see a physio or doctor if pain persists.' });

    const vol = MUSCLES.filter(([m]) => plan.finalSets[m]).map(([m, label]) => {
      const w = plan.weak.has(m);
      return `<div class="lab${w ? ' weak' : ''}">${esc(label)}</div><div class="bar"><div class="${w ? 'weak' : ''}" style="width:${plan.finalSets[m] / maxSets * 100}%"></div></div><div class="n">${plan.finalSets[m]}</div>`;
    }).join('');

    const rows = list => list.map(it => {
      const x = EX[it.id];
      return `<tr><td class="ex"><b><span class="tag m">${esc(MUSCLE_LABEL[it.m])}</span>${esc(x.n)}${it.weak ? '<span class="tag weak">Priority</span>' : ''}${it.tech ? `<span class="tag tech">${TECH_TAG[it.tech]}</span>` : ''}${it.alts && it.alts.length ? `<button type="button" class="swap" data-swap="${esc(it.key)}" title="Swap exercise">Swap</button>` : ''}</b><span class="note">${esc(x.t)}</span>${it.tech ? `<span class="note tech-note"><b>${TECH_TAG[it.tech]}</b> ${esc(TECH_TEXT[it.tech])}</span>` : ''}</td>
        <td class="num">${it.sets}</td><td class="num">${x.r}</td><td class="num">${rir[x.k]}</td><td class="num">${rest[x.k]}</td></tr>`;
    }).join('');
    const subhead = (label, sets, min) => `<tr class="subhead"><td colspan="5"><span>${label}</span><span class="meta">${sets} sets · ~${min} min</span></td></tr>`;
    const cardioOn = d => p.cardio.filter(c => c.day === d && c.min > 0);
    const speedTxt = c => p.units === 'imperial' ? `${(c.speedKmh / KMH_PER_MPH).toFixed(1)} mph` : `${c.speedKmh.toFixed(1)} km/h`;
    const cardioBlock = (list, legDay) => !list.length ? '' : `<div class="cardio-block">
        <div class="cardio-title">Cardio${legDay ? '<span class="note"> · leg day: do it after lifting or 6+ h apart</span>' : ''}</div>
        ${list.map(c => {
          const info = cardioInfo(c, p.weightKg);
          const detail = CARDIO_TYPES[c.type]?.tread ? `${speedTxt(c)} · ${c.incline}% incline` : '';
          return `<div class="cardio-line"><b>${esc(info.name)}</b><span>${c.min} min${detail ? ' · ' + detail : ''}</span><span class="num">${p.scope === 'training' ? '' : `≈ ${fmt(info.kcal)} kcal · `}${info.met.toFixed(1)} METs</span></div>`;
        }).join('')}</div>`;
    const finBlock = f => `<div class="cardio-block fin-block"><div class="cardio-title fin-title">Finisher · ~${f.min} min<span class="note"> · supersets: do each pair back to back</span></div>
        <div class="tbl-wrap"><table><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>RIR</th><th>Rest</th></tr></thead><tbody>${f.items.map(it => {
          const x = EX[it.id];
          return `<tr><td class="ex"><b><span class="tag m">${it.label}</span>${esc(x.n)}</b></td><td class="num">${it.sets}</td><td class="num">${x.r}</td><td class="num">${rir.i}</td><td class="num">${it.label.endsWith('1') ? '0 s' : '60–90 s'}</td></tr>`;
        }).join('')}</tbody></table></div></div>`;
    const isLegDay = s => s && s.items.some(it => it.m === 'quads' || it.m === 'hamstrings');
    const days = WEEK.map(d => {
      const s = plan.sessions.find(x => x.day === d);
      const cardio = cardioOn(d);
      if (!s && !cardio.length) return '';
      if (!s) {
        const mins = cardio.reduce((a, c) => a + c.min, 0);
        return `<article class="day cardio-day"><div class="day-head"><h3>${d} · Cardio</h3><span class="meta">~${mins} min</span></div>${cardioBlock(cardio, false)}</article>`;
      }
      const two = s.pm.length > 0;
      const body = two
        ? subhead('Morning', s.amSets, s.amMin) + rows(s.am) + subhead(plan.mode === 'small' ? 'Evening · small muscles' : 'Evening', s.pmSets, s.pmMin) + rows(s.pm)
        : rows(s.am);
      return `
      <article class="day">
        <div class="day-head"><h3>${esc(s.day)} · ${esc(s.name)}</h3><span class="meta">${two ? '2 sessions · ' : ''}${s.totalSets} sets · ~${s.minutes} min${cardio.length ? ' + cardio' : ''}${s.finisher ? ' + finisher' : ''}</span></div>
        <div class="tbl-wrap"><table>
          <thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>RIR</th><th>Rest</th></tr></thead>
          <tbody>${body}</tbody></table></div>
        ${s.finisher ? finBlock(s.finisher) : ''}${cardioBlock(cardio, isLegDay(s))}
      </article>`;
    }).join('');
    const weekStrip = `<div class="week">${WEEK.map(d => {
      const s = plan.sessions.find(x => x.day === d);
      const cmin = cardioOn(d).reduce((a, c) => a + c.min, 0);
      return `<div class="wk${s ? ' lift' : ''}${!s && !cmin ? ' rest' : ''}"><b>${d}</b><span>${s ? esc(s.name) : (cmin ? 'Cardio' : 'Rest')}</span>${cmin && s ? `<span class="wk-c">+ ${cmin} min cardio</span>` : (cmin ? `<span class="wk-c">${cmin} min</span>` : '')}</div>`;
    }).join('')}</div>`;
    const cardioMin = p.cardio.reduce((a, c) => a + c.min, 0);
    const vigMin = p.cardio.reduce((a, c) => a + (cardioInfo(c, p.weightKg).vigorous ? c.min : 0), 0);
    const cardioKcal = p.cardio.reduce((a, c) => a + cardioInfo(c, p.weightKg).kcal, 0);
    const cardioNote = cardioMin
      ? `<div class="callout"><b>Cardio: ${cardioMin} min/week${p.scope === 'training' ? '' : ` (≈ ${fmt(cardioKcal)} kcal)`}</b>${cardioMin - vigMin} min moderate and ${vigMin} min vigorous. Health guidelines suggest 150–300 min of moderate or 75–150 min of vigorous activity per week.${p.scope === 'training' ? '' : ' These calories are already added to your daily calorie target.'}</div>`
      : `<div class="callout"><b>No cardio added</b>Add sessions in the Cardio section of the form. Incline walking and cycling are the easiest to recover from alongside lifting.</div>`;
    const doubleTip = plan.mode === 'off' ? '' : `<div class="callout"><b>${plan.mode === 'small' ? 'Evening small-muscle sessions' : 'Two sessions on training days'}</b>${plan.mode === 'small'
      ? 'Delts, arms, calves and abs move to a short evening session, so the morning session has more time for the big lifts.'
      : "Each day's volume is shared between a morning and an evening session, so every set is done fresher."} Leave at least 6 hours between sessions and eat a protein meal (≈ ${r5(0.4 * p.weightKg)} g) in between.</div>`;

    return `
      <div class="split-head"><h2>${p.days}-day ${esc(plan.split.name)}</h2><p>${esc(plan.split.why)}</p></div>
      <p class="hint" style="margin:-6px 0 0">Gym: ${esc((GYMS[p.gym] || GYMS.realleader).name)}</p>
      ${weakNames.length ? `<div class="callout"><b>Priority: ${esc(weakNames.join(', '))}</b>These get extra weekly sets and go first in each session while you're fresh.</div>`
        : '<div class="callout"><b>No weak points picked</b>Choose muscles in the form to add extra volume to them.</div>'}
      ${p.weak.filter(w => PART_TIPS[w]).map(w => `<div class="callout"><b>${esc(PART_LABEL[w])}</b>${esc(PART_TIPS[w])}</div>`).join('')}
      ${sb ? `<div class="callout"><b>Science-based style: 2 hard sets per exercise</b>Fewer sets per exercise but every set close to failure, with longer rests and more exercise variety per muscle. Weekly sets per muscle stay in the 10–20 range that research links to the most growth.</div>` : ''}
      ${doubleTip}
      ${notes.map(x => `<div class="callout${x.soft ? '' : ' bad'}"><b>${esc(x.t)}</b>${esc(x.d)}</div>`).join('')}
      ${Object.keys(p.swaps || {}).length ? '<div class="callout"><b>Swapped exercises</b>You changed some exercises. Swaps only apply while the same slot exists in the plan. <button type="button" class="btn small ghost" data-reset-swaps>Reset swaps</button></div>' : ''}
      <div><h3>Hard sets per muscle per week</h3><p class="hint" style="margin:2px 0 10px">Direct sets only. Compound lifts add extra indirect work (pressing for triceps and front delts, rows for biceps, squats for glutes).</p>
        <div class="vol">${vol}</div></div>
      <div><h3>Your week</h3>${weekStrip}</div>
      ${cardioNote}
      <div class="days">${days}</div>
      <div><h3>6-week block</h3>
        <div class="meso">
          ${sb ? `<div><b>Week 1</b>1–2 RIR: find your weights</div><div><b>Week 2</b>${rir.i} RIR, beat last week</div><div><b>Week 3</b>${rir.i} RIR, beat last week</div>
          <div><b>Week 4</b>${rir.i} RIR, beat last week</div><div><b>Week 5</b>${rir.i} RIR, beat last week</div><div class="deload"><b>Week 6</b>Deload: 1 set per exercise, 3 RIR</div>`
          : `<div><b>Week 1</b>${['3', '3', '2–3'][e]} RIR</div><div><b>Week 2</b>2–3 RIR</div><div><b>Week 3</b>2 RIR</div>
          <div><b>Week 4</b>1–2 RIR</div><div><b>Week 5</b>${e ? '0–1' : '1'} RIR</div><div class="deload"><b>Week 6</b>Deload: half the sets, 3–4 RIR</div>`}
        </div></div>
      <div class="cols">
        <div><h3>How to progress</h3><ul class="tight">
          ${sb ? `<li>Set 1: take it to ${rir.i === '0' ? 'failure' : 'about 1 rep from failure'} in the rep range. Set 2: same weight (or about 10% lighter) to the same effort.</li>
          <li>When set 1 reaches the top of the rep range, add the smallest weight step next session.</li>
          <li>On isolation exercises you can add a few lengthened partials (bottom half of the rep) after the last full rep.</li>`
          : '<li>Double progression: hit the top of the rep range on every set, then add the smallest weight step (one pin or 2.5–5 kg plate).</li>'}
          <li>RIR = reps in reserve: how many more clean reps you could have done.</li>
          <li>Log every set. Keep the same exercises for the whole 6 weeks.</li>
          <li>Warm up with 2–3 lighter ramp-up sets on the first exercise for each muscle.</li>
        </ul></div>
        <div><h3>Machine tips</h3><ul class="tight">
          <li>Set the seat so the machine's pivot lines up with your joint (elbow, knee or shoulder).</li>
          <li>Plate-loaded machines: add plates evenly to both sides; note your settings in your log.</li>
          <li>Control the lowering for 2–3 s and use the full range, especially the stretched position.</li>
          <li>Swap any exercise that hurts a joint — untick that machine and the plan updates.</li>
        </ul></div>
      </div>`;
  }

  // Original line drawings of gym equipment for the drifting background (no photos, so nothing to license).
  const GYM_ICONS = [
    '<rect x="10" y="34" width="11" height="32" rx="3"/><rect x="21" y="40" width="7" height="20" rx="2"/><rect x="28" y="46" width="44" height="8" rx="3"/><rect x="72" y="40" width="7" height="20" rx="2"/><rect x="79" y="34" width="11" height="32" rx="3"/>', // dumbbell
    '<path d="M4 50H96"/><rect x="16" y="24" width="8" height="52" rx="2"/><rect x="25" y="31" width="6" height="38" rx="2"/><rect x="76" y="24" width="8" height="52" rx="2"/><rect x="69" y="31" width="6" height="38" rx="2"/><path d="M35 44v12M65 44v12"/>', // barbell
    '<path d="M27 84Q20 58 37 44H63Q80 58 73 84Z"/><path d="M37 44V30Q37 15 50 15T63 30V44"/><path d="M35 70H65"/>', // kettlebell
    '<circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="8"/><path d="M50 16v8M50 76v8M16 50h8M76 50h8"/>', // weight plate
    '<rect x="8" y="40" width="84" height="12" rx="5"/><path d="M26 52v28M74 52v28M16 80h20M64 80h20M48 40V30"/>', // bench
    '<path d="M24 8V92M76 8V92M24 8H76"/><path d="M14 92H36M64 92H86"/><path d="M24 34h-8M76 34h8M24 62h12M76 62H64"/><path d="M6 28H94"/><rect x="8" y="20" width="5" height="16" rx="1.5"/><rect x="87" y="20" width="5" height="16" rx="1.5"/>', // squat rack
    '<path d="M22 92V10H78V92"/><path d="M12 92H32M68 92H88"/><circle cx="30" cy="20" r="5"/><circle cx="70" cy="20" r="5"/><path d="M30 25Q32 52 40 64M70 25Q68 52 60 64"/><rect x="36" y="64" width="8" height="5" rx="1.5"/><rect x="56" y="64" width="8" height="5" rx="1.5"/>', // cable crossover
    '<g transform="rotate(-35 50 50)"><rect x="10" y="34" width="11" height="32" rx="3"/><rect x="21" y="40" width="7" height="20" rx="2"/><rect x="28" y="46" width="44" height="8" rx="3"/><rect x="72" y="40" width="7" height="20" rx="2"/><rect x="79" y="34" width="11" height="32" rx="3"/></g>', // tilted dumbbell
  ];
  function gymField(scale) {
    const specs = [ // left %, top %, size vw, depth, duration s, delay s, icon
      [3, 10, 15, 18, 14, 0, 0], [76, 5, 17, 26, 17, -4, 1], [86, 46, 14, 14, 19, -8, 2], [8, 60, 16, 30, 16, -2, 3],
      [42, 76, 13, 22, 15, -6, 4], [64, 70, 15, 12, 20, -10, 5], [28, 3, 11, 34, 13, -3, 6], [54, 32, 10, 8, 21, -12, 7],
    ];
    return specs.map(s => `<div class="fc" style="left:${s[0]}%;top:${s[1]}%;width:${s[2] * scale}vw;--d:${s[3]}"><i style="--t:${s[4]}s;--dl:${s[5]}s"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke">${GYM_ICONS[s[6]]}</svg></i></div>`).join('');
  }

  // ---------------------------------------------------------------- Dark "cosmos" look: drifting cards, grain, cursor glow, scroll reveal
  function motionInit() {
    const root = document.documentElement;
    const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const bg = document.createElement('div');
    bg.className = 'cosmos-bg'; bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = gymField(1);
    const grain = document.createElement('div'); grain.className = 'pp-grain'; grain.setAttribute('aria-hidden', 'true');
    const glow = document.createElement('div'); glow.className = 'pp-glow'; glow.setAttribute('aria-hidden', 'true');
    document.body.prepend(bg); document.body.append(grain, glow);
    if (reduce) return;
    root.classList.add('js-motion');
    // scrolling moves near equipment more than far equipment
    window.addEventListener('scroll', () => bg.style.setProperty('--sy', Math.min(4, window.scrollY / innerHeight).toFixed(3)), { passive: true });
    // parallax + cursor glow (mouse only)
    if (window.matchMedia && matchMedia('(pointer: fine)').matches) {
      let px = 0, py = 0, raf = 0;
      window.addEventListener('pointermove', ev => {
        px = ev.clientX; py = ev.clientY;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          bg.style.setProperty('--mx', (px / innerWidth - .5) * 2);
          bg.style.setProperty('--my', (py / innerHeight - .5) * 2);
          glow.style.transform = `translate3d(${px}px, ${py}px, 0)`; glow.classList.add('on');
        });
      }, { passive: true });
      document.addEventListener('pointerleave', () => glow.classList.remove('on'));
    }
    // blocks of the input form fade up as they scroll into view
    const blocks = [...document.querySelectorAll('.form .block')];
    const show = el => el.classList.add('in');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.05 });
      blocks.forEach((b, i) => { b.style.transitionDelay = Math.min(i, 6) * 60 + 'ms'; io.observe(b); });
    }
    setTimeout(() => blocks.forEach(show), 2500); // never leave anything hidden
  }

  // ---------------------------------------------------------------- 3D: barbell on the start page, tilting cards
  // A barbell built from CSS 3D cylinders: flat strips around the rim plus two round end caps.
  function cylinder(x, r, len, faces, rgb, cap) {
    const h = (2 * r * Math.tan(Math.PI / faces) + .8).toFixed(2);
    let out = '';
    for (let i = 0; i < faces; i++) {
      const a = i * 360 / faces, light = .55 + .45 * Math.max(0, Math.cos((a - 50) * Math.PI / 180));
      const c = rgb.map(v => Math.round(v * light)).join(',');
      out += `<i style="width:${len}px;height:${h}px;margin:${-h / 2}px 0 0 ${-len / 2}px;background:rgb(${c});transform:translateX(${x}px) rotateX(${a}deg) translateZ(${r}px)"></i>`;
    }
    if (cap) [-1, 1].forEach(side => {
      out += `<i class="bb-cap" style="width:${2 * r}px;height:${2 * r}px;margin:${-r}px 0 0 ${-r}px;--c:rgb(${rgb.join(',')});transform:translateX(${x + side * len / 2}px) rotateY(90deg)"></i>`;
    });
    return out;
  }
  function buildBarbell() {
    const el = $('barbell');
    if (!el) return;
    const steel = [200, 199, 194], red = [226, 96, 84], dark = [70, 70, 76];
    let html = cylinder(0, 4.5, 330, 10, steel);
    [-1, 1].forEach(s => {
      html += cylinder(s * 92, 11, 8, 12, steel, true) + cylinder(s * 106, 52, 16, 28, red, true)
        + cylinder(s * 122, 42, 12, 24, dark, true) + cylinder(s * 135, 31, 10, 20, steel, true) + cylinder(s * 146, 9, 9, 12, dark, true);
    });
    el.innerHTML = html;
    // drag (mouse or finger) to turn it
    const wrap = el.closest('.bb-wrap'), drag = el.parentElement;
    let from = null, turn = 0;
    wrap.addEventListener('pointerdown', ev => { from = ev.clientX - turn * 2; try { wrap.setPointerCapture(ev.pointerId); } catch (_) { /* not supported */ } });
    wrap.addEventListener('pointermove', ev => { if (from === null) return; turn = (ev.clientX - from) / 2; drag.style.transform = `rotateY(${turn}deg)`; });
    ['pointerup', 'pointercancel'].forEach(t => wrap.addEventListener(t, () => { from = null; }));
  }
  // Tiles and cards lean toward the pointer with a moving highlight; big blocks lean less.
  function cardTilt() {
    if (!(window.matchMedia && matchMedia('(pointer: fine)').matches) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const sel = '.kpi, .meal, .badge.on, .day';
    let cur = null;
    const reset = el => { if (!el) return; el.classList.remove('tilting'); ['--tx', '--ty', '--gx', '--gy'].forEach(v => el.style.removeProperty(v)); };
    document.addEventListener('pointermove', ev => {
      const el = ev.target.closest ? ev.target.closest(sel) : null;
      if (cur && cur !== el) reset(cur);
      cur = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      const max = Math.max(1.6, Math.min(12, 2400 / Math.max(r.width, r.height)));
      el.classList.add('tilting');
      el.style.setProperty('--ty', ((x - .5) * max).toFixed(2) + 'deg');
      el.style.setProperty('--tx', ((.5 - y) * max).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    }, { passive: true });
    document.addEventListener('pointerleave', () => { reset(cur); cur = null; });
  }

  // ---------------------------------------------------------------- Start page and 3D button tilt
  function coverInit() {
    const cover = $('cover');
    if (!cover) return;
    const icons = document.createElement('div'); icons.className = 'cosmos-bg cover-icons'; icons.setAttribute('aria-hidden', 'true'); icons.innerHTML = gymField(.9); cover.prepend(icons);
    const parts = () => [document.querySelector('.top'), document.querySelector('main')];
    const open = () => {
      cover.classList.remove('leaving'); cover.hidden = false;
      parts().forEach(el => el && el.setAttribute('inert', ''));
      document.body.style.overflow = 'hidden';
      setTimeout(() => $('cover-start').focus({ preventScroll: true }), 50);
    };
    const start = () => {
      try { sessionStorage.setItem('pp_started', '1'); } catch (_) { /* storage blocked */ }
      cover.classList.add('leaving');
      parts().forEach(el => el && el.removeAttribute('inert'));
      document.body.style.overflow = '';
      setTimeout(() => { cover.hidden = true; }, 850);
    };
    $('cover-start').addEventListener('click', start);
    document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !cover.hidden && !cover.classList.contains('leaving')) { ev.preventDefault(); start(); } });
    cover.addEventListener('pointermove', ev => {
      cover.style.setProperty('--mx', (ev.clientX / innerWidth - .5) * 2);
      cover.style.setProperty('--my', (ev.clientY / innerHeight - .5) * 2);
    });
    document.querySelector('.brand').addEventListener('click', open); // the logo brings the start page back
    let seen = false;
    try { seen = sessionStorage.getItem('pp_started') === '1'; } catch (_) { /* storage blocked */ }
    if (!seen && !/[#&]p=/.test(location.hash)) open(); // friends opening a share link go straight to the plan
  }
  // Buttons lean toward the pointer a little, like real raised keys.
  function tiltInit() {
    if (!(window.matchMedia && matchMedia('(pointer: fine)').matches) || (matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const sel = '.btn, .chip span';
    let cur = null;
    const reset = el => { if (el) { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); } };
    document.addEventListener('pointermove', ev => {
      const el = ev.target.closest ? ev.target.closest(sel) : null;
      if (cur && cur !== el) reset(cur);
      cur = el;
      if (!el || el.disabled) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      el.style.setProperty('--ry', ((ev.clientX - r.left) / r.width - .5) * 14 + 'deg');
      el.style.setProperty('--rx', ((ev.clientY - r.top) / r.height - .5) * -14 + 'deg');
    }, { passive: true });
    document.addEventListener('pointerleave', () => { reset(cur); cur = null; });
  }

  // ---------------------------------------------------------------- Cloud accounts (Supabase REST, no library)
  const cloudOn = !!(CLOUD.url && CLOUD.key);
  const SES_KEY = 'pp_cloud_session', TS_KEY = 'pp_cloud_ts';
  const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (_) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* storage blocked */ } };
  let cloudSes = cloudOn ? jget(SES_KEY, null) : null;
  const cloudStatus = t => { const el = $('cloud-status'); if (el) el.textContent = t; };
  const cloudMsg = t => { const el = $('cloud-msg'); if (el) el.textContent = t || ''; };
  function setSession(s) {
    cloudSes = s;
    if (s) jset(SES_KEY, s); else { try { localStorage.removeItem(SES_KEY); } catch (_) { /* storage blocked */ } }
    renderCloud();
  }
  function renderCloud() {
    if (!cloudOn) return;
    const b = $('btn-account');
    b.hidden = false;
    b.textContent = cloudSes ? 'Account' : 'Sign in';
    $('cloud-out').hidden = !!cloudSes;
    $('cloud-in').hidden = !cloudSes;
    $('cloud-who').textContent = cloudSes ? cloudSes.email || '' : '';
  }
  const sesFrom = (r, email) => ({ at: r.access_token, rt: r.refresh_token, exp: Date.now() + (r.expires_in || 3600) * 1000, uid: r.user && r.user.id, email: (r.user && r.user.email) || email });
  async function authCall(path, body) {
    const res = await fetch(CLOUD.url + '/auth/v1/' + path, { method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(j.msg || j.error_description || j.message || j.error || ('Error ' + res.status)); e.status = res.status; throw e; }
    return j;
  }
  async function cloudToken() {
    if (!cloudSes) return null;
    if (Date.now() < cloudSes.exp - 60000) return cloudSes.at;
    try { setSession(sesFrom(await authCall('token?grant_type=refresh_token', { refresh_token: cloudSes.rt }), cloudSes.email)); return cloudSes.at; }
    catch (e) { if (e.status === 400 || e.status === 401) setSession(null); return null; } // offline keeps the session
  }
  async function cloudRest(method, query, body, extra) {
    const t = await cloudToken();
    if (!t) throw new Error('signed out');
    const res = await fetch(CLOUD.url + '/rest/v1/lifters' + query, {
      method, headers: Object.assign({ apikey: CLOUD.key, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, extra || {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error('Cloud error ' + res.status);
    return method === 'GET' ? res.json() : null;
  }
  const cloudDirty = new Set();
  let cloudTimer = null;
  function cloudQueue(name) {
    if (!cloudOn || !cloudSes || !name || name === '_') return;
    cloudDirty.add(name);
    clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudFlush, 800);
  }
  async function cloudFlush() {
    const names = [...cloudDirty]; cloudDirty.clear();
    let failed = false;
    for (const nm of names) {
      const prof = loadProfiles()[nm];
      if (!prof || !cloudSes) continue;
      const ts = new Date().toISOString();
      try {
        await cloudRest('POST', '?on_conflict=user_id,name', { user_id: cloudSes.uid, name: nm, profile: prof, weights: (jget(WLOG_KEY, {})[nm]) || [], updated_at: ts }, { Prefer: 'resolution=merge-duplicates,return=minimal' });
        const m = jget(TS_KEY, {}); m[nm] = ts; jset(TS_KEY, m);
      } catch (_) { cloudDirty.add(nm); failed = true; }
    }
    cloudStatus(failed ? 'Could not sync — will retry' : 'Saved online ✓');
    if (failed) { clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudFlush, 15000); }
  }
  async function cloudDelete(name) {
    if (!cloudOn || !cloudSes || !name) return;
    try { await cloudRest('DELETE', '?name=eq.' + encodeURIComponent(name)); const m = jget(TS_KEY, {}); delete m[name]; jset(TS_KEY, m); } catch (_) { cloudStatus('Could not delete online — try again'); }
  }
  // Pull everything from the cloud, merge with this browser, and push anything only this browser has.
  async function cloudSync() {
    if (!cloudOn || !cloudSes) return;
    cloudStatus('Syncing…');
    try {
      const rows = await cloudRest('GET', '?select=name,profile,weights,updated_at');
      const profs = loadProfiles(), logs = jget(WLOG_KEY, {}), ts = jget(TS_KEY, {});
      const seen = new Set(); let curChanged = false;
      const cur = $('profile-select').value;
      const okE = e => e && /^\d{4}-\d{2}-\d{2}$/.test(e.d) && Number.isFinite(+e.w) && e.w > 20 && e.w < 400;
      rows.forEach(r => {
        if (!r || !r.name || !r.profile || typeof r.profile !== 'object') return;
        seen.add(r.name);
        const cloudNewer = !profs[r.name] || !ts[r.name] || r.updated_at > ts[r.name];
        const byDate = {};
        const add = list => (Array.isArray(list) ? list : []).filter(okE).forEach(e => { byDate[e.d] = { d: e.d, w: +e.w }; });
        if (cloudNewer) { add(logs[r.name]); add(r.weights); } else { add(r.weights); add(logs[r.name]); }
        logs[r.name] = Object.values(byDate).sort((x, y) => (x.d < y.d ? -1 : 1));
        if (cloudNewer) { profs[r.name] = Object.assign({}, r.profile, { name: r.name }); ts[r.name] = r.updated_at; if (r.name === cur) curChanged = true; }
        else cloudDirty.add(r.name);
      });
      Object.keys(profs).forEach(nm => { if (!seen.has(nm)) cloudDirty.add(nm); });
      saveProfiles(profs); jset(WLOG_KEY, logs); jset(TS_KEY, ts);
      refreshProfiles(cur);
      if (curChanged && profs[cur]) { writeState(profs[cur]); update(); }
      cloudStatus(cloudDirty.size ? 'Syncing…' : 'Saved online ✓');
      if (cloudDirty.size) cloudFlush();
    } catch (e) { cloudStatus('Could not sync — check your connection'); }
  }
  async function cloudAuth(signup) {
    const email = $('cloud-email').value.trim(), password = $('cloud-pass').value;
    if (!email || password.length < 6) { cloudMsg('Enter your email and a password of at least 6 characters.'); return; }
    cloudMsg(signup ? 'Creating account…' : 'Signing in…');
    try {
      if (signup) {
        const r = await authCall('signup', { email, password });
        if (!r.access_token) { cloudMsg('Account created. Check your email and click the confirmation link, then sign in.'); return; }
        setSession(sesFrom(r, email));
      } else {
        setSession(sesFrom(await authCall('token?grant_type=password', { email, password }), email));
      }
      $('cloud-pass').value = ''; cloudMsg('');
      await cloudSync();
    } catch (e) { cloudMsg(/failed to fetch|load failed|networkerror/i.test(e.message) ? 'Cannot reach the server. Check your connection.' : e.message); }
  }
  function cloudInit() {
    if (!cloudOn) return;
    renderCloud();
    $('btn-account').addEventListener('click', () => { $('cloud-box').hidden = !$('cloud-box').hidden; });
    $('cloud-signin').addEventListener('click', () => cloudAuth(false));
    $('cloud-signup').addEventListener('click', () => cloudAuth(true));
    ['cloud-email', 'cloud-pass'].forEach(id => $(id).addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); cloudAuth(false); } }));
    $('cloud-sync').addEventListener('click', cloudSync);
    $('cloud-signout').addEventListener('click', () => { setSession(null); cloudStatus(''); cloudMsg(''); toast('Signed out. Your lifters stay saved in this browser.'); });
    if (cloudSes) cloudSync();
  }

  // ---------------------------------------------------------------- Progress tracker
  const WLOG_KEY = 'pp_weights';
  const logKey = () => $('profile-select').value || '_';
  function loadLog() {
    try { const all = JSON.parse(localStorage.getItem(WLOG_KEY) || '{}'); return Array.isArray(all[logKey()]) ? all[logKey()] : []; } catch (_) { return []; }
  }
  function saveLog(list) {
    try { const all = JSON.parse(localStorage.getItem(WLOG_KEY) || '{}'); all[logKey()] = list; localStorage.setItem(WLOG_KEY, JSON.stringify(all)); cloudQueue(logKey()); return true; } catch (_) { return false; }
  }
  const pad2 = x => String(x).padStart(2, '0');
  function todayStr() { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
  const sum = arr => arr.reduce((x, y) => x + y, 0);

  // Least-squares weight trend over the last 4 weeks (only entries after the last applied adjustment).
  function analyseLog(log, p, n) {
    const all = [...log].sort((x, y) => (x.d < y.d ? -1 : 1));
    const out = { all, ready: false, win: 0, expected: p.goal === 'cut' ? -n.weeklyKg : n.weeklyKg };
    if (!all.length) return out;
    const last = dayNum(all[all.length - 1].d);
    const win = all.filter(e => dayNum(e.d) > last - 28 && (!p.adjustDate || e.d > p.adjustDate));
    out.win = win.length;
    if (win.length < 6 || dayNum(win[win.length - 1].d) - dayNum(win[0].d) < 14) return out;
    const x0 = dayNum(win[0].d);
    const xs = win.map(e => dayNum(e.d) - x0), ys = win.map(e => e.w);
    const mx = sum(xs) / xs.length, my = sum(ys) / ys.length;
    let sxx = 0, sxy = 0;
    xs.forEach((x, i) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (ys[i] - my); });
    out.rate = sxx ? sxy / sxx * 7 : 0; // kg per week
    out.ready = true;
    out.diff = out.rate - out.expected;
    const tol = Math.max(0.1, Math.abs(out.expected) * 0.25);
    if (Math.abs(out.diff) > tol) {
      const corr = Math.round(Math.max(-300, Math.min(300, -out.diff * 1100)) / 25) * 25; // 7700 kcal per kg, per day
      const next = Math.max(-500, Math.min(500, (p.adjust || 0) + corr));
      out.corr = next - (p.adjust || 0);
      if (Math.abs(out.corr) >= 50) out.suggest = next;
    }
    return out;
  }

  function chartSvg(all, p) {
    const pts = all.slice(-60);
    if (pts.length < 2) return '';
    const W = 640, H = 190, L = 46, R = 12, T = 12, B = 24;
    const disp = kg => p.units === 'imperial' ? kg / 0.45359237 : kg;
    const x0 = dayNum(pts[0].d), span = Math.max(1, dayNum(pts[pts.length - 1].d) - x0);
    const vals = pts.map(e => disp(e.w));
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pv = Math.max(0.5, (hi - lo) * 0.15); lo -= pv; hi += pv;
    const X = d => L + (dayNum(d) - x0) / span * (W - L - R);
    const Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const avg = pts.map(e => { const near = pts.filter(q => dayNum(q.d) <= dayNum(e.d) && dayNum(q.d) > dayNum(e.d) - 7); return disp(sum(near.map(q => q.w)) / near.length); });
    const line = pts.map((e, i) => `${X(e.d).toFixed(1)},${Y(avg[i]).toFixed(1)}`).join(' ');
    const dots = pts.map((e, i) => `<circle cx="${X(e.d).toFixed(1)}" cy="${Y(vals[i]).toFixed(1)}" r="3" fill="var(--accent)" fill-opacity=".45"/>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Weight over time" style="width:100%;height:auto;display:block">
      <line x1="${L}" y1="${T}" x2="${L}" y2="${H - B}" stroke="var(--line)"/><line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="var(--line)"/>
      <text x="${L - 6}" y="${T + 9}" text-anchor="end">${hi.toFixed(1)}</text><text x="${L - 6}" y="${H - B}" text-anchor="end">${lo.toFixed(1)}</text>
      <text x="${L}" y="${H - 6}">${pts[0].d}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${pts[pts.length - 1].d}</text>
      ${dots}<polyline points="${line}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  }

  function renderProgress(p, n) {
    const log = loadLog();
    const an = analyseLog(log, p, n);
    const all = an.all;
    const unit = p.units === 'imperial' ? 'lb' : 'kg';
    const sr = kg => `${kg >= 0 ? '+' : '−'}${wUnit(p, Math.abs(kg), 2)} / week`;
    let kpis = '';
    if (all.length) {
      const lastD = dayNum(all[all.length - 1].d);
      const recent = all.filter(e => dayNum(e.d) > lastD - 7);
      const avg7 = sum(recent.map(e => e.w)) / recent.length;
      const ch = all[all.length - 1].w - all[0].w;
      kpis = `<div class="kpis">
        <div class="kpi" style="--c:var(--ink)"><div class="k">Latest</div><div class="v">${wUnit(p, all[all.length - 1].w).replace(/ (kg|lb)$/, '')}</div><div class="u">${unit} · ${all[all.length - 1].d}</div></div>
        <div class="kpi" style="--c:var(--accent)"><div class="k">7-day average</div><div class="v">${wUnit(p, avg7).replace(/ (kg|lb)$/, '')}</div><div class="u">${unit}</div></div>
        <div class="kpi" style="--c:var(--yellow)"><div class="k">Change since first</div><div class="v">${ch >= 0 ? '+' : '−'}${wUnit(p, Math.abs(ch)).replace(/ (kg|lb)$/, '')}</div><div class="u">${unit} · ${all.length} weigh-ins</div></div>
        <div class="kpi" style="--c:var(--green)"><div class="k">Trend (4 weeks)</div><div class="v" style="font-size:1.1rem">${an.ready ? sr(an.rate) : '—'}</div><div class="u">target ${sr(an.expected)}</div></div>
      </div>`;
    }
    let verdict;
    if (!all.length) verdict = '<div class="callout"><b>Add your first weigh-in</b>Weigh yourself every morning after the toilet, before eating. After two weeks the app can check your progress against your target and suggest a calorie change.</div>';
    else if (!an.ready) verdict = `<div class="callout"><b>Keep logging</b>The app needs at least 6 weigh-ins spread over 14 days${p.adjustDate ? ' since your last adjustment' : ''} to judge your trend (${an.win} so far).</div>`;
    else if (an.suggest !== undefined) verdict = `<div class="callout"><b>${an.corr > 0 ? 'Eat a little more' : 'Eat a little less'}</b>Your trend is ${sr(an.rate)} but your target is ${sr(an.expected)}. Change your calories by ${an.corr > 0 ? '+' : '−'}${Math.abs(an.corr)} kcal a day (about ${fmt(n.target + an.corr)} kcal). <button type="button" class="btn small" data-apply-adj="${an.suggest}">Apply this change</button></div>`;
    else verdict = `<div class="callout"><b>On track</b>Your trend is ${sr(an.rate)} against a target of ${sr(an.expected)}. Keep your calories where they are.</div>`;
    const adjNote = p.adjust ? `<div class="callout"><b>Current adjustment: ${p.adjust > 0 ? '+' : '−'}${Math.abs(p.adjust)} kcal a day</b>It is already included in your targets. <button type="button" class="btn small ghost" data-reset-adj>Reset to plan</button></div>` : '';
    const rows = [...all].reverse().slice(0, 14).map(e => `<tr><td class="num">${e.d}</td><td class="num">${wUnit(p, e.w)}</td><td><button type="button" class="btn small ghost" data-del="${e.d}">Delete</button></td></tr>`).join('');
    return `
      <div class="split-head"><h2>Progress tracker</h2><p>Weigh in each morning; the app compares your trend with your target.</p></div>
      <div class="pg-add">
        <div class="field"><label for="pg-date">Date</label><input id="pg-date" type="date" value="${todayStr()}"></div>
        <div class="field"><label for="pg-weight">Weight (${unit})</label><input id="pg-weight" type="number" step="0.1" min="30" max="900" inputmode="decimal"></div>
        <button type="button" class="btn" id="pg-add">Add weigh-in</button>
      </div>
      ${kpis}
      ${chartSvg(all, p)}
      ${verdict}${adjNote}
      ${rows ? `<div class="tbl-wrap"><table><thead><tr><th>Date</th><th>Weight</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}
      <p class="hint">Entries are saved in this browser under the selected lifter. Single days jump around by 1 to 2 kg from water and food, so the trend matters more than any one weigh-in.</p>`;
  }

  // ---------------------------------------------------------------- Meal planner, daily checklist, workout log, strength, badges
  const WO_KEY = 'pp_workouts', DAILY_KEY = 'pp_daily', ITEMS_KEY = 'pp_items', MEAL_KEY = 'pp_meal', LIFTER_KEYS = () => [WLOG_KEY, WO_KEY, DAILY_KEY, ITEMS_KEY];
  const lifterGet = (k, d) => { const all = jget(k, {}); return all[logKey()] !== undefined ? all[logKey()] : d; };
  const lifterSet = (k, v) => { const all = jget(k, {}); all[logKey()] = v; return jset(k, all); };
  const KG_PER_LB = 0.45359237;
  const toDisp = (kg, p) => (p.units === 'imperial' ? kg / KG_PER_LB : kg);
  const fromDisp = (v, p) => (p.units === 'imperial' ? v * KG_PER_LB : v);
  const unitW = p => (p.units === 'imperial' ? 'lb' : 'kg');
  const numFmt = (v, d = 1) => String(Math.round(v * 10 ** d) / 10 ** d);
  const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return `${t.getUTCFullYear()}-${pad2(t.getUTCMonth() + 1)}-${pad2(t.getUTCDate())}`; };
  const weekStart = s => { const [y, m, d] = s.split('-').map(Number); const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; return addDays(s, -dow); }; // Monday

  // ---- food database (per 100 g: protein, carbs, fat) for the sample day of meals
  const FOODS = {
    chicken: { n: 'Chicken breast, cooked', p: 31, c: 0, f: 3.6, max: 350 }, beef: { n: 'Lean beef, cooked', p: 26, c: 0, f: 10, max: 300 }, salmon: { n: 'Salmon, cooked', p: 22, c: 0, f: 12, max: 300 },
    whitefish: { n: 'White fish, cooked', p: 23, c: 0, f: 2.5, max: 350 }, pork: { n: 'Lean pork loin, cooked', p: 27, c: 0, f: 6, max: 300 }, shrimp: { n: 'Prawns, cooked', p: 24, c: 0.2, f: 1.5, max: 300 },
    egg: { n: 'Whole eggs', p: 12.6, c: 1.1, f: 9.5, max: 250, piece: 50, pn: 'egg' }, yogurt: { n: 'Greek yogurt, fat-free', p: 10, c: 3.6, f: 0.4, max: 400 }, cottage: { n: 'Cottage cheese, low-fat', p: 11, c: 3.4, f: 4.3, max: 300 },
    whey: { n: 'Whey protein powder', p: 80, c: 8, f: 6, max: 40 }, tofu: { n: 'Firm tofu', p: 8, c: 1.9, f: 4.8, max: 300 }, tempeh: { n: 'Tempeh', p: 19, c: 9, f: 11, max: 250 }, seitan: { n: 'Seitan', p: 25, c: 4, f: 1.9, max: 250 }, lentils: { n: 'Lentils, cooked', p: 9, c: 20, f: 0.4, max: 250 },
    soymilk: { n: 'Soy milk, unsweetened', p: 3.3, c: 1.5, f: 1.8, max: 400 },
    rice: { n: 'White rice, cooked', p: 2.7, c: 28, f: 0.3, max: 450 }, noodles: { n: 'Rice noodles, cooked', p: 1.8, c: 25, f: 0.2, max: 450 }, oats: { n: 'Rolled oats, dry', p: 13, c: 66, f: 7, max: 120 },
    potato: { n: 'Potato, boiled', p: 2, c: 17, f: 0.1, max: 500 }, bread: { n: 'Wholegrain bread', p: 13, c: 41, f: 4, max: 140, piece: 35, pn: 'slice' }, pasta: { n: 'Pasta, cooked', p: 5.8, c: 31, f: 0.9, max: 350 },
    banana: { n: 'Banana', p: 1.1, c: 23, f: 0.3, max: 240, piece: 120, pn: 'banana' }, fruit: { n: 'Mixed fruit', p: 0.8, c: 14, f: 0.3, max: 300 }, sweetpot: { n: 'Sweet potato, boiled', p: 1.6, c: 20, f: 0.1, max: 450 },
    oil: { n: 'Olive oil', p: 0, c: 0, f: 100, max: 25, small: 1 }, pb: { n: 'Peanut butter', p: 25, c: 20, f: 50, max: 40, small: 1 }, almonds: { n: 'Almonds', p: 21, c: 22, f: 50, max: 40, small: 1 }, avocado: { n: 'Avocado', p: 2, c: 9, f: 15, max: 100 },
  };
  const MEAL_STYLES = { std: 'Standard', asian: 'Asian (rice and noodles)', veg: 'Vegetarian' };
  // each meal: share of the day, then food options for [protein, carb, fat]
  const MEAL_TEMPLATES = {
    std: [
      { name: 'Breakfast', share: .25, pro: ['egg', 'yogurt', 'whey'], carb: ['oats', 'bread', 'banana'], fat: ['pb', 'almonds'], veg: '' },
      { name: 'Lunch', share: .30, pro: ['chicken', 'beef', 'salmon'], carb: ['rice', 'potato', 'pasta'], fat: ['oil', 'avocado'], veg: 'Vegetables or salad, 150 g' },
      { name: 'Snack', share: .15, pro: ['yogurt', 'whey', 'cottage'], carb: ['banana', 'fruit', 'bread'], fat: ['almonds', 'pb'], veg: '' },
      { name: 'Dinner', share: .30, pro: ['salmon', 'chicken', 'beef'], carb: ['rice', 'sweetpot', 'potato'], fat: ['oil', 'avocado'], veg: 'Vegetables, 150 g' },
    ],
    asian: [
      { name: 'Breakfast', share: .25, pro: ['egg', 'tofu', 'yogurt'], carb: ['noodles', 'rice', 'bread'], fat: ['oil', 'pb'], veg: 'Greens, 80 g' },
      { name: 'Lunch', share: .30, pro: ['chicken', 'pork', 'shrimp'], carb: ['rice', 'noodles'], fat: ['oil', 'avocado'], veg: 'Stir-fried vegetables, 150 g' },
      { name: 'Snack', share: .15, pro: ['yogurt', 'whey', 'soymilk'], carb: ['banana', 'fruit'], fat: ['almonds', 'pb'], veg: '' },
      { name: 'Dinner', share: .30, pro: ['whitefish', 'beef', 'tofu'], carb: ['rice', 'noodles', 'sweetpot'], fat: ['oil', 'avocado'], veg: 'Soup greens or vegetables, 150 g' },
    ],
    veg: [
      { name: 'Breakfast', share: .25, pro: ['egg', 'yogurt', 'whey'], carb: ['oats', 'bread', 'banana'], fat: ['pb', 'almonds'], veg: '' },
      { name: 'Lunch', share: .30, pro: ['tempeh', 'seitan', 'tofu'], carb: ['rice', 'pasta', 'potato'], fat: ['oil', 'avocado'], veg: 'Vegetables or salad, 150 g' },
      { name: 'Snack', share: .15, pro: ['yogurt', 'cottage', 'whey'], carb: ['banana', 'fruit', 'bread'], fat: ['almonds', 'pb'], veg: '' },
      { name: 'Dinner', share: .30, pro: ['seitan', 'tempeh', 'lentils'], carb: ['rice', 'sweetpot', 'pasta'], fat: ['oil', 'avocado'], veg: 'Vegetables, 150 g' },
    ],
  };
  // Non-negative least squares for up to 3 foods: find grams so protein, carbs and fat land on the targets (protein weighted highest).
  function solveFoods(ids, target) {
    const W = [3, 2, 1.4], fixed = {}, tgt = target.slice();
    let active = ids.slice();
    for (let guard = 0; guard < 8 && active.length; guard++) {
      const n = active.length;
      const A = active.map(id => [FOODS[id].p / 100, FOODS[id].c / 100, FOODS[id].f / 100]);
      const M = Array.from({ length: n }, () => Array(n).fill(0)), v = Array(n).fill(0);
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) for (let k = 0; k < 3; k++) M[i][j] += W[k] * A[i][k] * A[j][k];
        for (let k = 0; k < 3; k++) v[i] += W[k] * A[i][k] * tgt[k];
        M[i][i] += 1e-6;
      }
      for (let i = 0; i < n; i++) { // gaussian elimination
        let mx = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[mx][i])) mx = r;
        [M[i], M[mx]] = [M[mx], M[i]]; [v[i], v[mx]] = [v[mx], v[i]];
        for (let r = i + 1; r < n; r++) { const f = M[r][i] / M[i][i]; for (let c = i; c < n; c++) M[r][c] -= f * M[i][c]; v[r] -= f * v[i]; }
      }
      const x = Array(n).fill(0);
      for (let i = n - 1; i >= 0; i--) { let s = v[i]; for (let c = i + 1; c < n; c++) s -= M[i][c] * x[c]; x[i] = s / M[i][i]; }
      let worst = 0; for (let i = 1; i < n; i++) if (x[i] < x[worst]) worst = i;
      if (x[worst] < 0) { active.splice(worst, 1); continue; } // a food that would have to be negative: drop it
      const over = active.findIndex((id, i) => x[i] > FOODS[id].max); // too big a portion: pin it at its maximum and re-solve the rest
      if (over >= 0) {
        const id = active[over], g = FOODS[id].max;
        fixed[id] = g; tgt[0] -= FOODS[id].p / 100 * g; tgt[1] -= FOODS[id].c / 100 * g; tgt[2] -= FOODS[id].f / 100 * g;
        active.splice(over, 1); continue;
      }
      return Object.assign({}, fixed, Object.fromEntries(active.map((id, i) => [id, x[i]])));
    }
    return fixed;
  }
  function buildMeals(n, style, seed) {
    const tpl = MEAL_TEMPLATES[style] || MEAL_TEMPLATES.std;
    return tpl.map((m, mi) => {
      const pick = (arr, off) => arr[(seed + mi + off) % arr.length];
      const proId = pick(m.pro, 0), carbId = pick(m.carb, 1), fatId = pick(m.fat, 2);
      const grams = solveFoods([proId, carbId, fatId], [n.protein * m.share, n.carbs * m.share, n.fat * m.share]);
      const items = [];
      let P = 0, C = 0, F = 0;
      [proId, carbId, fatId].forEach(id => {
        let g = grams[id] || 0; const food = FOODS[id];
        g = food.piece ? Math.max(0, Math.round(g / food.piece)) * food.piece : (food.small || g < 25 ? Math.round(g) : Math.round(g / 5) * 5);
        if (g < (food.small ? 3 : 15) && !food.piece) return;
        if (food.piece && g === 0) return;
        P += food.p * g / 100; C += food.c * g / 100; F += food.f * g / 100;
        items.push({ id, g, label: food.piece ? `${g / food.piece} ${food.pn}${g / food.piece === 1 ? '' : 's'} (${g} g)` : `${g} g` });
      });
      // fine-tune calories: nudge the carb food so the meal lands on its share of the day's calories
      const want = n.target * m.share, carbItem = items.find(it => it.id === carbId);
      if (carbItem) {
        const food = FOODS[carbId], perG = (food.p * 4 + food.c * 4 + food.f * 9) / 100, step = food.piece || 5;
        let g = carbItem.g + Math.max(-0.35 * carbItem.g, Math.min(0.35 * carbItem.g + 40, (want - (P * 4 + C * 4 + F * 9)) / perG));
        g = Math.min(food.max, Math.max(food.piece ? food.piece : 15, Math.round(g / step) * step));
        P += food.p * (g - carbItem.g) / 100; C += food.c * (g - carbItem.g) / 100; F += food.f * (g - carbItem.g) / 100;
        carbItem.g = g; carbItem.label = food.piece ? `${g / food.piece} ${food.pn}${g / food.piece === 1 ? '' : 's'} (${g} g)` : `${g} g`;
      }
      return { name: m.name, items, veg: m.veg, P: Math.round(P), C: Math.round(C), F: Math.round(F), kcal: Math.round(P * 4 + C * 4 + F * 9) };
    });
  }
  function mealPlannerHtml(p, n) {
    const st = jget(MEAL_KEY, { style: 'std', seed: 0 });
    const meals = buildMeals(n, MEAL_STYLES[st.style] ? st.style : 'std', st.seed | 0);
    const tot = meals.reduce((a, m) => ({ P: a.P + m.P, C: a.C + m.C, F: a.F + m.F, kcal: a.kcal + m.kcal }), { P: 0, C: 0, F: 0, kcal: 0 });
    return `<div class="meal-planner" id="meal-planner">
      <div class="split-head"><h2>Sample day of meals</h2><p>One way to hit today's targets with ordinary foods. Swap any food for one with similar macros.</p></div>
      <div class="pg-add"><div class="field"><label for="meal-style">Food style</label><select id="meal-style">${Object.entries(MEAL_STYLES).map(([k, v]) => `<option value="${k}"${k === st.style ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></div>
        <button type="button" class="btn ghost" id="meal-shuffle">Shuffle foods</button></div>
      <div class="meal-grid">${meals.map(m => `<article class="meal"><div class="meal-head"><h3>${esc(m.name)}</h3><span class="meta">${m.kcal} kcal · P ${m.P} · C ${m.C} · F ${m.F}</span></div>
        <ul class="tight">${m.items.map(it => `<li><b>${esc(FOODS[it.id].n)}</b> <span class="num">${esc(it.label)}</span></li>`).join('')}${m.veg ? `<li class="muted">${esc(m.veg)} (free)</li>` : ''}</ul></article>`).join('')}</div>
      <div class="callout"><b>Day total: ${tot.kcal} kcal · protein ${tot.P} g · carbs ${tot.C} g · fat ${tot.F} g</b>Your target is ${fmt(n.target)} kcal, ${n.protein} g protein, ${n.carbs} g carbs and ${n.fat} g fat. Food weights are cooked unless it says dry. Vegetables, herbs and zero-calorie drinks are on top of this.${n.cycle ? ' On lifting days you can add the extra carbs from the calorie cycling box.' : ''}</div>
    </div>`;
  }

  // ---- daily checklist (water, supplements, steps, sleep) with streaks
  const DEFAULT_ITEMS = [['creatine', 'Creatine 3–5 g'], ['protein', 'Hit your protein target'], ['steps', 'Hit your step goal'], ['sleep', 'Sleep 7+ hours'], ['vitd', 'Vitamin D / omega-3 (if you take them)']];
  const GLASS_L = 0.25;
  function dailyData() { return lifterGet(DAILY_KEY, {}); }
  function dailyItems() { const c = lifterGet(ITEMS_KEY, null); return Array.isArray(c) ? c : DEFAULT_ITEMS.map(x => x[0]); }
  function itemLabel(id) { const d = DEFAULT_ITEMS.find(x => x[0] === id); return d ? d[1] : id.replace(/^c:/, ''); }
  function dayDone(rec, items, glassesTarget) { return !!rec && (rec.w || 0) >= glassesTarget && items.every(i => (rec.t || []).includes(i)); }
  function checklistStreaks(glassesTarget) {
    const data = dailyData(), items = dailyItems(), today = todayStr();
    const done = d => dayDone(data[d], items, glassesTarget);
    let cur = 0, d = done(today) ? today : addDays(today, -1);
    while (done(d)) { cur++; d = addDays(d, -1); }
    const days = Object.keys(data).filter(isDate).sort(); let best = 0, run = 0, prev = null;
    days.forEach(x => { if (done(x)) { run = prev && addDays(prev, 1) === x ? run + 1 : 1; best = Math.max(best, run); prev = x; } else { run = 0; prev = null; } });
    return { cur, best };
  }
  function renderToday(p, n) {
    const items = dailyItems(), today = todayStr(), data = dailyData(), rec = data[today] || { w: 0, t: [] };
    const isTrain = !!(lastPlan && lastPlan.sessions.some(s => s.day === WEEK[(new Date().getDay() + 6) % 7]));
    const litres = n ? (isTrain ? n.waterTrain : n.waterRest) : 2.5;
    const glasses = Math.max(1, Math.round(litres / GLASS_L));
    const st = checklistStreaks(glasses);
    const strip = Array.from({ length: 14 }, (_, i) => { const d = addDays(today, i - 13); return `<span class="dot${dayDone(data[d], items, glasses) ? ' on' : ''}${d === today ? ' now' : ''}" title="${d}"></span>`; }).join('');
    const prot = n ? `${n.protein} g protein` : '';
    return `
      <div class="split-head"><h2>Today</h2><p>${isTrain ? 'Training day' : 'Rest day'} · ${today}. Tick things off; every box ticked and the water goal reached counts as a perfect day.</p></div>
      <div class="streakbar"><div class="kpi" style="--c:var(--green)"><div class="k">Perfect-day streak</div><div class="v">${st.cur}</div><div class="u">best ${st.best}</div></div>
        <div class="dots" aria-label="Last 14 days">${strip}</div></div>
      <div class="water"><div><b>Water</b><span class="hint">Goal ${litres.toFixed(1)} L today (${glasses} glasses of 250 ml)</span></div>
        <div class="stepper"><button type="button" class="btn small ghost" data-water="-1" aria-label="One less glass">−</button><span class="num" id="water-n">${rec.w || 0} / ${glasses}</span><button type="button" class="btn small" data-water="1" aria-label="One more glass">+</button></div></div>
      <div class="water-bar"><i style="width:${Math.min(100, Math.round((rec.w || 0) / glasses * 100))}%"></i></div>
      <ul class="check">${items.map(id => `<li><label class="chip"><input type="checkbox" data-tick="${esc(id)}"${(rec.t || []).includes(id) ? ' checked' : ''}><span>${esc(itemLabel(id))}${id === 'protein' && prot ? ` <small>(${prot})</small>` : ''}${id === 'steps' ? ` <small>(${fmt(p.steps)} steps)</small>` : ''}</span></label>
        ${DEFAULT_ITEMS.some(x => x[0] === id) ? '' : `<button type="button" class="btn small ghost" data-rmitem="${esc(id)}" aria-label="Remove">×</button>`}</li>`).join('')}</ul>
      <div class="pg-add"><div class="field"><label for="item-new">Add your own item</label><input id="item-new" type="text" maxlength="40" placeholder="e.g. Magnesium, stretch 10 min"></div><button type="button" class="btn ghost" id="item-add">Add</button></div>
      <p class="hint">Saved in this browser under the selected lifter. Changing the item list changes what counts as a perfect day, so old days are judged by the current list.</p>
      ${badgesHtml(p, false)}`;
  }

  // ---- workout log
  function workouts() { const w = lifterGet(WO_KEY, []); return Array.isArray(w) ? w : []; }
  function planExercises(day) { // exercises of one planned session, in order, with the rep range
    const s = lastPlan && lastPlan.sessions.find(x => x.day === day);
    if (!s) return [];
    const list = [...s.am, ...(s.pm || [])].map(it => ({ id: it.id, sets: it.sets }));
    if (s.finisher) s.finisher.items.forEach(it => list.push({ id: it.id, sets: it.sets }));
    return list.filter(x => EX[x.id]);
  }
  const repRange = id => { const m = String(EX[id].r).match(/(\d+)\D+(\d+)/); return m ? [+m[1], +m[2]] : [8, 12]; };
  const e1rm = (w, r) => w * (1 + Math.min(r, 15) / 30);
  function lastSession(id, before) {
    const ws = workouts().filter(s => !before || s.d < before);
    for (let i = ws.length - 1; i >= 0; i--) { const e = ws[i].ex.find(x => x.id === id && x.sets.length); if (e) return { d: ws[i].d, sets: e.sets }; }
    return null;
  }
  function suggestNext(id, p) {
    const last = lastSession(id); if (!last) return null;
    const [lo, hi] = repRange(id), unit = unitW(p);
    const top = Math.max(...last.sets.map(s => s.w)), work = last.sets.filter(s => s.w >= top * 0.9);
    const step = p.units === 'imperial' ? 5 : 2.5;
    if (work.every(s => s.r >= hi)) return { text: `Every set hit ${hi} reps. Add weight: ${numFmt(toDisp(top, p) + step)} ${unit} × ${lo}+`, w: toDisp(top, p) + step };
    const minR = Math.min(...work.map(s => s.r));
    return { text: `Same weight, beat last time: ${numFmt(toDisp(top, p))} ${unit} × ${Math.min(hi, minR + 1)}+ on every set`, w: toDisp(top, p) };
  }
  function renderLog(p) {
    const days = lastPlan ? lastPlan.sessions.map(s => s.day) : [];
    const sel = jget('pp_logday', {}); const today = WEEK[(new Date().getDay() + 6) % 7];
    const day = days.includes(sel[logKey()]) ? sel[logKey()] : (days.includes(today) ? today : days[0]);
    const sess = lastPlan && lastPlan.sessions.find(s => s.day === day);
    const unit = unitW(p);
    const exRows = !sess ? '<div class="callout bad"><b>No training plan yet</b>Pick your training days in the form first. Then each session shows up here to log.</div>' : planExercises(day).map((ex, i) => {
      const x = EX[ex.id], last = lastSession(ex.id), sug = suggestNext(ex.id, p);
      const setsN = Math.max(1, ex.sets);
      return `<article class="lg-ex" data-ex="${esc(ex.id)}"><div class="lg-head"><b>${esc(trName(x.n))}</b><span class="meta">${ex.sets} × ${esc(x.r)}</span></div>
        ${last ? `<div class="hint">Last time (${last.d}): ${last.sets.map(s => `${numFmt(toDisp(s.w, p))}×${s.r}`).join(', ')} ${unit}</div>` : '<div class="hint">First time logging this one.</div>'}
        ${sug ? `<div class="sug">${esc(sug.text)}</div>` : ''}
        <div class="lg-sets">${Array.from({ length: setsN }, (_, k) => { const ls = last && (last.sets[k] || last.sets[last.sets.length - 1]); return `<div class="lg-set"><span class="num">${k + 1}</span>
          <input type="number" inputmode="decimal" step="0.5" min="0" placeholder="${ls ? numFmt(toDisp(ls.w, p)) : unit}" aria-label="Weight (${unit}) set ${k + 1}" data-f="w">
          <span>×</span><input type="number" inputmode="numeric" step="1" min="0" placeholder="${ls ? ls.r : 'reps'}" aria-label="Reps set ${k + 1}" data-f="r"></div>`; }).join('')}</div>
        <button type="button" class="btn small ghost" data-addset="${i}">Add set</button></article>`;
    }).join('');
    const recent = workouts().slice(-8).reverse().map(s => `<tr><td class="num">${s.d}</td><td>${esc(s.name)}</td><td class="num">${s.ex.reduce((a, e) => a + e.sets.length, 0)} sets</td><td class="num">${fmt(toDisp(s.ex.reduce((a, e) => a + e.sets.reduce((b, t) => b + t.w * t.r, 0), 0), p))} ${unit}</td><td><button type="button" class="btn small ghost" data-delwo="${esc(s.d)}|${esc(s.name)}">Delete</button></td></tr>`).join('');
    return `
      <div class="split-head"><h2>Workout log</h2><p>Log your sets after each session. The app remembers last time and tells you what to beat.</p></div>
      <div class="pg-add"><div class="field"><label for="lg-day">Session</label><select id="lg-day">${days.map(d => { const s = lastPlan.sessions.find(x => x.day === d); return `<option value="${d}"${d === day ? ' selected' : ''}>${d} · ${esc(s.name)}</option>`; }).join('') || '<option>No sessions</option>'}</select></div>
        <div class="field"><label for="lg-date">Date</label><input id="lg-date" type="date" value="${todayStr()}"></div></div>
      <div id="lg-body">${exRows}</div>
      ${sess ? '<div class="pg-add"><button type="button" class="btn" id="lg-save">Save workout</button><span class="hint">Empty sets are skipped.</span></div>' : ''}
      ${recent ? `<div><h3>Recent workouts</h3><div class="tbl-wrap"><table><thead><tr><th>Date</th><th>Session</th><th>Sets</th><th>Volume</th><th></th></tr></thead><tbody>${recent}</tbody></table></div></div>` : ''}
      ${strengthHtml(p)}
      ${plateCalcHtml(p)}
      ${badgesHtml(p, true)}`;
  }
  const trName = s => s; // exercise names stay in English (Vietnamese translation covers the interface)

  // ---- strength charts and PRs
  function exerciseHistory(id) {
    return workouts().map(s => { const e = s.ex.find(x => x.id === id && x.sets.length); if (!e) return null; const best = e.sets.reduce((a, t) => (e1rm(t.w, t.r) > e1rm(a.w, a.r) ? t : a), e.sets[0]); return { d: s.d, best, vol: e.sets.reduce((a, t) => a + t.w * t.r, 0) }; }).filter(Boolean);
  }
  function loggedExercises() {
    const seen = new Map();
    workouts().forEach(s => s.ex.forEach(e => { if (e.sets.length && EX[e.id]) seen.set(e.id, (seen.get(e.id) || 0) + 1); }));
    return [...seen.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
  function lineSvg(pts, p) {
    if (pts.length < 2) return '<p class="hint">Log this exercise in at least two sessions to see a trend.</p>';
    const W = 560, H = 180, L = 44, R = 12, T = 12, B = 26;
    const ys = pts.map(x => x.y), mn = Math.min(...ys), mx = Math.max(...ys), pad = (mx - mn) * 0.15 || 1;
    const y0 = mn - pad, y1 = mx + pad, t0 = dayNum(pts[0].d), t1 = dayNum(pts[pts.length - 1].d) || t0 + 1;
    const X = d => L + (dayNum(d) - t0) / Math.max(1, t1 - t0) * (W - L - R), Y = v => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
    const path = pts.map((q, i) => `${i ? 'L' : 'M'}${X(q.d).toFixed(1)} ${Y(q.y).toFixed(1)}`).join(' ');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimated one-rep max over time"><line x1="${L}" x2="${W - R}" y1="${Y(mn)}" y2="${Y(mn)}" stroke="var(--line)"/><line x1="${L}" x2="${W - R}" y1="${Y(mx)}" y2="${Y(mx)}" stroke="var(--line)"/>
      <text x="4" y="${Y(mx) + 4}" fill="var(--muted)" font-size="11">${numFmt(toDisp(mx, p))}</text><text x="4" y="${Y(mn) + 4}" fill="var(--muted)" font-size="11">${numFmt(toDisp(mn, p))}</text>
      <path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round"/>${pts.map(q => `<circle cx="${X(q.d).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="3.4" fill="var(--accent)"/>`).join('')}
      <text x="${L}" y="${H - 6}" fill="var(--muted)" font-size="11">${pts[0].d}</text><text x="${W - R}" y="${H - 6}" text-anchor="end" fill="var(--muted)" font-size="11">${pts[pts.length - 1].d}</text></svg>`;
  }
  function strengthBody(p, id) {
    const h = exerciseHistory(id); if (!h.length) return '';
    const unit = unitW(p);
    let prE = 0, prW = null; h.forEach(x => { x.pr = e1rm(x.best.w, x.best.r) > prE + 1e-9; if (x.pr) prE = e1rm(x.best.w, x.best.r); });
    const heaviest = Math.max(...workouts().flatMap(s => s.ex.filter(e => e.id === id).flatMap(e => e.sets.map(t => t.w))));
    prW = workouts().flatMap(s => s.ex.filter(e => e.id === id).flatMap(e => e.sets.filter(t => t.w === heaviest).map(t => t.r))).reduce((a, b) => Math.max(a, b), 0);
    return `<div class="kpis"><div class="kpi" style="--c:var(--accent)"><div class="k">Best estimated 1RM</div><div class="v">${numFmt(toDisp(prE, p))}</div><div class="u">${unit}</div></div>
      <div class="kpi" style="--c:var(--yellow)"><div class="k">Heaviest set</div><div class="v">${numFmt(toDisp(heaviest, p))}</div><div class="u">${unit} × ${prW}</div></div>
      <div class="kpi" style="--c:var(--green)"><div class="k">Sessions logged</div><div class="v">${h.length}</div><div class="u">first ${h[0].d}</div></div></div>
      ${lineSvg(h.map(x => ({ d: x.d, y: e1rm(x.best.w, x.best.r) })), p)}
      <div class="tbl-wrap"><table><thead><tr><th>Date</th><th>Best set</th><th>Est. 1RM</th><th></th></tr></thead><tbody>${[...h].reverse().slice(0, 6).map(x => `<tr><td class="num">${x.d}</td><td class="num">${numFmt(toDisp(x.best.w, p))} ${unit} × ${x.best.r}</td><td class="num">${numFmt(toDisp(e1rm(x.best.w, x.best.r), p))} ${unit}</td><td>${x.pr ? '<span class="tag m">PR</span>' : ''}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function strengthHtml(p) {
    const ids = loggedExercises();
    if (!ids.length) return `<div><h3>Strength and PRs</h3><p class="hint">Save a workout and your estimated one-rep max, personal records and trend show up here. (Estimate: weight × (1 + reps ÷ 30), most accurate under about 10 reps.)</p></div>`;
    const cur = jget('pp_strex', {})[logKey()]; const id = ids.includes(cur) ? cur : ids[0];
    return `<div><h3>Strength and PRs</h3><div class="field" style="max-width:360px"><label for="st-ex">Exercise</label><select id="st-ex">${ids.map(x => `<option value="${esc(x)}"${x === id ? ' selected' : ''}>${esc(EX[x].n)}</option>`).join('')}</select></div><div id="st-body">${strengthBody(p, id)}</div></div>`;
  }

  // ---- plate and warm-up calculator
  const PLATES = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
  function plateCalc(target, bar, unit) {
    const plates = PLATES[unit]; let side = (target - bar) / 2; const out = []; if (side < 0) return null;
    plates.forEach(pl => { const n = Math.floor(side / pl + 1e-9); if (n > 0) { out.push([pl, n]); side -= n * pl; } });
    const loaded = target - 2 * side; // what the bar actually weighs
    return { out, loaded, rem: 2 * side };
  }
  function plateCalcBody(p) {
    const unit = unitW(p), pref = jget('pp_plate', {});
    const bar = +($('pc-bar') ? $('pc-bar').value : (pref.bar || (unit === 'kg' ? 20 : 45))), target = +($('pc-target') ? $('pc-target').value : (pref.target || ''));
    if (!(target > 0)) return '<p class="hint">Enter the weight you want on the bar.</p>';
    const r = plateCalc(target, bar, unit);
    if (!r) return `<p class="hint">That is lighter than the bar (${bar} ${unit}).</p>`;
    const snap = w => { const q = plateCalc(w, bar, unit); return q ? q.loaded : bar; };
    const ramp = [[bar, 10, 'Empty bar'], [target * .5, 5, ''], [target * .7, 3, ''], [target * .85, 1, '']].filter(x => x[0] >= bar && (x[2] || x[0] > bar + 1)).map(x => [snap(x[0]), x[1], x[2]]);
    const dedup = ramp.filter((x, i) => !i || x[0] > ramp[i - 1][0]);
    return `<div class="plates">${r.out.length ? r.out.map(([pl, n]) => `<span class="plate" style="--s:${Math.min(1, 0.45 + pl / (unit === 'kg' ? 25 : 45) * .55)}">${pl}<small>× ${n}</small></span>`).join('') : '<span class="hint">Just the bar.</span>'}<span class="hint">per side</span></div>
      <p class="hint">${r.rem > 0.01 ? `Closest you can load is ${numFmt(r.loaded, 2)} ${unit} (${numFmt(r.rem, 2)} ${unit} short with standard plates). ` : ''}Bar ${bar} ${unit}.</p>
      <div class="tbl-wrap"><table><thead><tr><th>Warm-up</th><th>Weight</th><th>Reps</th></tr></thead><tbody>${dedup.map((x, i) => `<tr><td>${x[2] || 'Ramp ' + i}</td><td class="num">${numFmt(x[0], 2)} ${unit}</td><td class="num">${x[1]}</td></tr>`).join('')}<tr><td><b>Working sets</b></td><td class="num">${numFmt(r.loaded, 2)} ${unit}</td><td class="num">as planned</td></tr></tbody></table></div>`;
  }
  function plateCalcHtml(p) {
    const unit = unitW(p), pref = jget('pp_plate', {});
    const bars = unit === 'kg' ? [20, 15, 10, 7.5] : [45, 35, 25, 15];
    return `<div><h3>Plate and warm-up calculator</h3><div class="pg-add"><div class="field"><label for="pc-target">Target weight (${unit})</label><input id="pc-target" type="number" inputmode="decimal" step="0.5" min="0" value="${pref.target || ''}"></div>
      <div class="field"><label for="pc-bar">Bar (${unit})</label><select id="pc-bar">${bars.map(b => `<option value="${b}"${+pref.bar === b ? ' selected' : ''}>${b}</option>`).join('')}</select></div></div><div id="pc-out">${plateCalcBody(p)}</div></div>`;
  }

  // ---- streaks and badges
  function trainingStats(p) {
    const ws = workouts(), perWeek = {};
    ws.forEach(s => { const k = weekStart(s.d); perWeek[k] = (perWeek[k] || 0) + 1; });
    const need = Math.max(1, Math.min(p.days || 3, 6)), thisW = weekStart(todayStr());
    const ok = k => (perWeek[k] || 0) >= need;
    let cur = 0, k = ok(thisW) ? thisW : addDays(thisW, -7); while (ok(k)) { cur++; k = addDays(k, -7); }
    const keys = Object.keys(perWeek).sort(); let best = 0, run = 0, prev = null;
    keys.forEach(x => { if (ok(x)) { run = prev && addDays(prev, 7) === x ? run + 1 : 1; best = Math.max(best, run); prev = x; } else { run = 0; prev = null; } });
    const tonnage = sum(ws.map(s => sum(s.ex.map(e => sum(e.sets.map(t => t.w * t.r))))));
    let prs = 0; loggedExercises().forEach(id => { let m = 0, c = 0; exerciseHistory(id).forEach(x => { const v = e1rm(x.best.w, x.best.r); if (v > m + 1e-9) { if (c) prs++; m = v; } c++; }); });
    return { n: ws.length, cur, best, tonnage, prs, need };
  }
  function weighStats() {
    const all = loadLog().filter(e => isDate(e.d)).sort((a, b) => (a.d < b.d ? -1 : 1)), days = [...new Set(all.map(e => e.d))];
    const today = todayStr(); let cur = 0, d = days.includes(today) ? today : addDays(today, -1); while (days.includes(d)) { cur++; d = addDays(d, -1); }
    let best = 0, run = 0, prev = null; days.forEach(x => { run = prev && addDays(prev, 1) === x ? run + 1 : 1; best = Math.max(best, run); prev = x; });
    return { n: all.length, cur, best, change: all.length ? all[all.length - 1].w - all[0].w : 0 };
  }
  function allStats(p) {
    const t = trainingStats(p), w = weighStats(); let ck = { cur: 0, best: 0 };
    try { ck = checklistStreaks(Math.max(1, Math.round((lastNut ? lastNut.waterRest : 2.5) / GLASS_L))); } catch (_) { /* no nutrition yet */ }
    return { t, w, ck };
  }
  const BADGES = [
    ['first_weigh', 'First weigh-in', 'Log your weight once', s => s.w.n >= 1],
    ['weigh7', '7 days in a row', 'Weigh in 7 days running', s => s.w.best >= 7],
    ['weigh30', '30 weigh-ins', 'Log 30 weigh-ins', s => s.w.n >= 30],
    ['down2', '2 kg down', 'Lose 2 kg from your first weigh-in', s => s.w.change <= -2],
    ['down5', '5 kg down', 'Lose 5 kg from your first weigh-in', s => s.w.change <= -5],
    ['first_wo', 'First workout', 'Save a workout in the log', s => s.t.n >= 1],
    ['wo10', '10 workouts', 'Save 10 workouts', s => s.t.n >= 10],
    ['wo50', '50 workouts', 'Save 50 workouts', s => s.t.n >= 50],
    ['pr1', 'First PR', 'Beat your estimated 1RM on any exercise', s => s.t.prs >= 1],
    ['pr10', '10 PRs', 'Set 10 personal records', s => s.t.prs >= 10],
    ['wk4', '4-week streak', '4 weeks in a row hitting your planned sessions', s => s.t.best >= 4],
    ['wk12', '12-week streak', '12 weeks in a row: a full block and more', s => s.t.best >= 12],
    ['ton10', '10 tonnes lifted', 'Total weight × reps over 10,000 kg', s => s.t.tonnage >= 10000],
    ['ton100', '100 tonnes lifted', 'Total weight × reps over 100,000 kg', s => s.t.tonnage >= 100000],
    ['ck7', 'Perfect week', '7 perfect checklist days in a row', s => s.ck.best >= 7],
    ['ck30', 'Perfect month', '30 perfect checklist days in a row', s => s.ck.best >= 30],
  ];
  const earnedSet = p => { const s = allStats(p); return new Set(BADGES.filter(b => b[3](s)).map(b => b[0])); };
  function badgeToasts(before, p) {
    const now = earnedSet(p); const fresh = BADGES.filter(b => now.has(b[0]) && !before.has(b[0]));
    if (fresh.length) setTimeout(() => toast(`Badge earned: ${fresh.map(b => b[1]).join(', ')}`), 600);
  }
  function badgesHtml(p, compact) {
    const s = allStats(p), got = BADGES.filter(b => b[3](s)).length;
    return `<div class="badges-block"><h3>Streaks and badges</h3>
      <div class="kpis"><div class="kpi" style="--c:var(--accent)"><div class="k">Training weeks in a row</div><div class="v">${s.t.cur}</div><div class="u">best ${s.t.best} · ${s.t.need}+ sessions a week</div></div>
        <div class="kpi" style="--c:var(--green)"><div class="k">Perfect checklist days</div><div class="v">${s.ck.cur}</div><div class="u">best ${s.ck.best}</div></div>
        <div class="kpi" style="--c:var(--yellow)"><div class="k">Weigh-in days in a row</div><div class="v">${s.w.cur}</div><div class="u">best ${s.w.best}</div></div></div>
      <p class="hint">${got} of ${BADGES.length} badges earned.</p>
      <div class="badges${compact ? ' compact' : ''}">${BADGES.map(b => `<div class="badge${b[3](s) ? ' on' : ''}" title="${esc(b[2])}"><span class="bi" aria-hidden="true">★</span><b>${esc(b[1])}</b><small>${esc(b[2])}</small></div>`).join('')}</div></div>`;
  }
  // ---- wiring for the new tabs (event delegation, so re-rendering never loses handlers)
  let lastP = null, lastNut = null;
  const refreshToday = () => { if (lastP) $('panel-today').innerHTML = renderToday(lastP, lastNut); if (LANG !== 'en') applyLang($('panel-today')); };
  const refreshLog = () => { if (lastP) $('panel-log').innerHTML = renderLog(lastP); if (LANG !== 'en') applyLang($('panel-log')); };
  function featuresInit() {
    $('panel-nutrition').addEventListener('change', ev => {
      if (ev.target.id !== 'meal-style') return;
      const st = jget(MEAL_KEY, { style: 'std', seed: 0 }); st.style = ev.target.value; st.seed = 0; jset(MEAL_KEY, st); update();
    });
    $('panel-nutrition').addEventListener('click', ev => {
      if (!ev.target.closest('#meal-shuffle')) return;
      const st = jget(MEAL_KEY, { style: 'std', seed: 0 }); st.seed = (st.seed | 0) + 1; jset(MEAL_KEY, st); update();
    });
    // ---- Today
    const todayRec = () => { const d = dailyData(); const r = d[todayStr()] || { w: 0, t: [] }; return [d, r]; };
    const saveRec = (d, r) => { d[todayStr()] = r; lifterSet(DAILY_KEY, d); };
    $('panel-today').addEventListener('click', ev => {
      const w = ev.target.closest('[data-water]'), rm = ev.target.closest('[data-rmitem]');
      if (w) {
        const before = earnedSet(lastP), [d, r] = todayRec();
        r.w = Math.max(0, (r.w || 0) + (+w.dataset.water)); saveRec(d, r); refreshToday(); badgeToasts(before, lastP);
      } else if (rm) {
        lifterSet(ITEMS_KEY, dailyItems().filter(x => x !== rm.dataset.rmitem)); refreshToday();
      } else if (ev.target.closest('#item-add')) {
        const v = $('item-new').value.trim().slice(0, 40); if (!v) return;
        const items = dailyItems(); const id = 'c:' + v; if (!items.includes(id)) items.push(id); lifterSet(ITEMS_KEY, items); refreshToday();
      }
    });
    $('panel-today').addEventListener('change', ev => {
      const t = ev.target.closest('[data-tick]'); if (!t) return;
      const before = earnedSet(lastP), [d, r] = todayRec(); const id = t.dataset.tick;
      r.t = (r.t || []).filter(x => x !== id); if (t.checked) r.t.push(id);
      saveRec(d, r); refreshToday(); badgeToasts(before, lastP);
    });
    $('panel-today').addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'item-new') { ev.preventDefault(); $('item-add').click(); } });
    // ---- Workout log
    $('panel-log').addEventListener('change', ev => {
      const t = ev.target;
      if (t.id === 'lg-day') { const s = jget('pp_logday', {}); s[logKey()] = t.value; jset('pp_logday', s); refreshLog(); }
      else if (t.id === 'st-ex') { const s = jget('pp_strex', {}); s[logKey()] = t.value; jset('pp_strex', s); $('st-body').innerHTML = strengthBody(lastP, t.value); }
      else if (t.id === 'pc-bar' || t.id === 'pc-target') { jset('pp_plate', { bar: $('pc-bar').value, target: $('pc-target').value }); $('pc-out').innerHTML = plateCalcBody(lastP); }
    });
    $('panel-log').addEventListener('input', ev => {
      if (ev.target.id === 'pc-target') { jset('pp_plate', { bar: $('pc-bar').value, target: ev.target.value }); $('pc-out').innerHTML = plateCalcBody(lastP); }
    });
    $('panel-log').addEventListener('click', ev => {
      const add = ev.target.closest('[data-addset]'), del = ev.target.closest('[data-delwo]');
      if (add) {
        const box = add.closest('.lg-ex').querySelector('.lg-sets'), n = box.children.length + 1, unit = unitW(lastP);
        box.insertAdjacentHTML('beforeend', `<div class="lg-set"><span class="num">${n}</span><input type="number" inputmode="decimal" step="0.5" min="0" placeholder="${unit}" aria-label="Weight (${unit}) set ${n}" data-f="w"><span>×</span><input type="number" inputmode="numeric" step="1" min="0" placeholder="reps" aria-label="Reps set ${n}" data-f="r"></div>`);
      } else if (del) {
        const [d, name] = del.dataset.delwo.split('|');
        lifterSet(WO_KEY, workouts().filter(s => !(s.d === d && s.name === name))); refreshLog();
      } else if (ev.target.closest('#lg-save')) saveWorkout();
    });
  }
  function saveWorkout() {
    const p = lastP, day = $('lg-day').value, sess = lastPlan && lastPlan.sessions.find(s => s.day === day), d = $('lg-date').value;
    if (!sess || !isDate(d)) { toast('Pick a session and a date first.'); return; }
    const ex = [];
    document.querySelectorAll('#lg-body .lg-ex').forEach(box => {
      const id = box.dataset.ex, sets = [];
      box.querySelectorAll('.lg-set').forEach(row => {
        const [wi, ri] = row.querySelectorAll('input');
        const val = i => { const v = parseFloat(i.value); return Number.isFinite(v) ? v : parseFloat(i.placeholder); };
        const w = val(wi), r = val(ri), typed = wi.value !== '' || ri.value !== '';
        if (typed && Number.isFinite(w) && Number.isFinite(r) && w >= 0 && r > 0) sets.push({ w: Math.round(fromDisp(w, p) * 100) / 100, r: Math.round(r) });
      });
      if (sets.length) ex.push({ id, n: EX[id].n, sets });
    });
    if (!ex.length) { toast('Type at least one set (weight and reps) first.'); return; }
    const before = earnedSet(p), prBefore = {};
    ex.forEach(e => { prBefore[e.id] = Math.max(0, ...exerciseHistory(e.id).map(x => e1rm(x.best.w, x.best.r))); });
    const list = workouts().filter(s => !(s.d === d && s.name === sess.name));
    list.push({ d, day, name: sess.name, ex }); list.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    lifterSet(WO_KEY, list.slice(-400));
    const prs = ex.filter(e => prBefore[e.id] > 0 && Math.max(...e.sets.map(t => e1rm(t.w, t.r))) > prBefore[e.id] + 1e-9);
    refreshLog();
    toast(`Saved ${sess.name}: ${ex.reduce((a, e) => a + e.sets.length, 0)} sets${prs.length ? ' · New PR: ' + prs.map(e => EX[e.id].n).join(', ') : ''}`);
    badgeToasts(before, p);
  }
  // ---- install as an app (the files manifest.webmanifest, sw.js and the icons sit next to index.html)
  function pwaInit() {
    const b = $('btn-install');
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { /* optional */ });
    if (!b) return;
    if ((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone) return;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    let ev = window.__ppInstall || null;
    if (ev || ios) b.hidden = false;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; b.hidden = false; });
    window.addEventListener('appinstalled', () => { b.hidden = true; });
    b.addEventListener('click', async () => {
      if (ev) { ev.prompt(); try { await ev.userChoice; } catch (_) { /* dismissed */ } ev = null; b.hidden = true; }
      else toast(ios ? 'On iPhone: tap the Share button, then Add to Home Screen.' : 'Open your browser menu and choose Install app or Add to Home screen.');
    });
  }

  // ---------------------------------------------------------------- Main update
  function syncUi(p) {
    document.querySelectorAll('.metric-only').forEach(el => { el.hidden = p.units !== 'metric'; });
    document.querySelectorAll('.imperial-only').forEach(el => { el.hidden = p.units !== 'imperial'; });
    $('weight-label').textContent = `Body weight (${p.units === 'imperial' ? 'lb' : 'kg'})`;
    document.querySelectorAll('.cut-only').forEach(el => { el.hidden = p.goal !== 'cut'; });
    document.querySelectorAll('.double-only').forEach(el => { el.hidden = p.double === 'off'; });
    $('session-label').textContent = p.double === 'off' ? 'Session length' : 'Morning session';
    const hints = {
      cut: 'Lose fat while keeping muscle: moderate deficit, high protein, heavy training.',
      main: 'Build muscle slowly with almost no fat gain — good for most intermediates.',
      bulk: 'Maximise muscle gain with a controlled surplus. Best when you start reasonably lean.',
    };
    $('goal-hint').textContent = hints[p.goal];
    const pre = $('steps-preset'); pre.value = [...pre.options].some(o => o.value === String(p.steps)) ? String(p.steps) : '';
    $('steps-hint').textContent = `Counts as × ${p.activity.toFixed(2)} on your resting burn, before lifting and cardio. Use your weekly average and leave out the treadmill sessions you add below.`;
    $('macro-hint').textContent = (MACRO_STYLES[p.macro] || MACRO_STYLES.bal).d;
    $('equip-count').textContent = `${p.equip.length}/${ALL_EQUIP.length}`;
    SCOPE_NUT.forEach(el => el.classList.toggle('scope-hide', p.scope === 'training'));
    SCOPE_TRAIN.forEach(el => el.classList.toggle('scope-hide', p.scope === 'nutrition'));
    document.querySelectorAll('.c-est').forEach(el => el.classList.toggle('scope-hide', p.scope === 'training'));
    const vis = { nutrition: p.scope !== 'training', training: p.scope !== 'nutrition', log: p.scope !== 'nutrition', today: p.scope !== 'training', progress: p.scope !== 'training' };
    TABS.forEach(t => { $('tab-' + t).classList.toggle('scope-hide', !vis[t]); $('panel-' + t).classList.toggle('scope-hide', !vis[t]); });
    const cur = document.querySelector('.tab[aria-selected="true"]');
    if (!cur || !vis[cur.id.replace('tab-', '')]) selectTab(TABS.find(t => vis[t]));
    $('scope-hint').textContent = { both: 'Calories, macros and a training plan.', nutrition: 'Only calories and macros. The form asks just what the numbers need.', training: 'Only the workout plan. Body measurements and food settings are hidden.' }[p.scope] || '';
    $('maint').hidden = p.calib !== 'custom';
    $('calib-hint').textContent = { std: 'Estimates are averages. If your weight drifts at the maintenance number, change this setting or use the Progress tab.', low: 'Lowers the maintenance estimate by 7%.', high: 'Raises the maintenance estimate by 7%.', custom: 'Enter your average daily maintenance, including lifting and cardio. Your own number beats any formula.' }[p.calib] || '';
    $('gym-hint').textContent = (GYMS[p.gym] || GYMS.realleader).hint;
    const sty = SPLIT_STYLES[p.split] || SPLIT_STYLES.auto;
    $('split-hint').textContent = sty.desc + ((sty.build ? !sty.build(p) : sty.plans && !sty.plans[p.days]) ? ' Not available with your current choices: the recommended split is used instead.' : '');
    document.querySelectorAll('#day-list input').forEach(i => { i.disabled = !i.checked && p.days >= 6; });
    $('days-count').textContent = `${p.days} day${p.days === 1 ? '' : 's'}`;
  }

  function update() {
    const p = readState();
    syncUi(p);
    const plan = p.days >= 2 && p.days <= 6 ? buildPlan(p) : null;
    if (plan && (p.session === 0 || (p.double !== 'off' && p.pmSession === 0))) {
      const mins = plan.sessions.map(s => s.minutes).filter(Boolean); // no time limit: use the planned session length for calories
      if (mins.length) p.trainMin = Math.round(mins.reduce((x, y) => x + y, 0) / mins.length);
    }
    const nut = nutrition(p);
    $('panel-nutrition').innerHTML = renderNutrition(p, nut);
    $('panel-progress').innerHTML = renderProgress(p, nut);
    lastPlan = plan; lastP = p; lastNut = nut;
    $('panel-nutrition').insertAdjacentHTML('beforeend', mealPlannerHtml(p, nut));
    $('panel-training').innerHTML = renderTraining(p, plan);
    $('panel-log').innerHTML = renderLog(p);
    $('panel-today').innerHTML = renderToday(p, nut);
    p.cardio.forEach((c, i) => { const el = $('c-est-' + i); if (el) el.textContent = `≈ ${fmt(cardioInfo(c, p.weightKg).kcal)} kcal`; });
    try { localStorage.setItem('pp_last', JSON.stringify(p)); } catch (_) { /* storage blocked */ }
    if (LANG !== 'en') applyLang(document.body);
  }

  // ---------------------------------------------------------------- Profiles & sharing
  function loadProfiles() { try { return JSON.parse(localStorage.getItem('pp_profiles') || '{}'); } catch (_) { return {}; } }
  function saveProfiles(o) { try { localStorage.setItem('pp_profiles', JSON.stringify(o)); return true; } catch (_) { return false; } }
  function refreshProfiles(selected) {
    const names = Object.keys(loadProfiles()).sort();
    $('profile-select').innerHTML = '<option value="">Saved lifters…</option>' + names.map(nm => `<option${nm === selected ? ' selected' : ''}>${esc(nm)}</option>`).join('');
  }

  function encodeState(p) { return btoa(unescape(encodeURIComponent(JSON.stringify(p)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function decodeState(str) {
    try { return JSON.parse(decodeURIComponent(escape(atob(str.replace(/-/g, '+').replace(/_/g, '/'))))); } catch (_) { return null; }
  }

  function applyTheme(t) {
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme');
    const b = $('btn-theme');
    if (b) { b.textContent = { auto: 'Theme: Auto', light: 'Theme: Light', dark: 'Theme: Dark' }[t] || 'Theme: Auto'; if (LANG !== 'en') applyLang(b); }
  }
  function selectTab(which) {
    const next = $('panel-' + which);
    if (next.hidden) { next.classList.add('flip-in'); next.addEventListener('animationend', () => next.classList.remove('flip-in'), { once: true }); }
    TABS.forEach(t => {
      $('tab-' + t).setAttribute('aria-selected', String(t === which));
      $('panel-' + t).hidden = t !== which;
    });
  }

  // ---------------------------------------------------------------- Init
  function init() {
    buildWeakChips();
    buildJointChips();
    buildInjuryChips();
    buildTechChips();
    buildScopeLists();
    buildDayChips();
    buildEquipment('realleader');
    renderCardioRows([], $('units').value);
    // example weak points so the first view shows a real plan
    ['upperChest', 'sideDelts', 'hamstrings'].forEach(id => { const el = $('weak-' + id); if (el) el.checked = true; });

    let restored = null;
    const m = location.hash.match(/p=([A-Za-z0-9_-]+)/);
    if (m) restored = decodeState(m[1]);
    if (!restored) { try { restored = JSON.parse(localStorage.getItem('pp_last') || 'null'); } catch (_) { restored = null; } }
    if (restored) writeState(restored);
    refreshProfiles(restored && restored.name);

    let lastUnits = $('units').value;
    $('units').addEventListener('change', () => {
      const u = $('units').value;
      if (u === lastUnits) return;
      const w = parseFloat($('weight').value);
      if (u === 'imperial') {
        if (Number.isFinite(w)) $('weight').value = (w / 0.45359237).toFixed(1);
        const cm = parseFloat($('height-cm').value);
        if (Number.isFinite(cm)) { const inches = Math.round(cm / 2.54); $('height-ft').value = Math.floor(inches / 12); $('height-in').value = inches % 12; }
      } else {
        if (Number.isFinite(w)) $('weight').value = (w * 0.45359237).toFixed(1);
        const ft = parseFloat($('height-ft').value) || 0, inch = parseFloat($('height-in').value) || 0;
        $('height-cm').value = Math.round((ft * 12 + inch) * 2.54);
      }
      renderCardioRows(readCardio(lastUnits), u); // convert treadmill speeds
      lastUnits = u;
    });
    $('btn-add-cardio').addEventListener('click', () => {
      const units = $('units').value;
      const list = readCardio(units);
      const train = WEEK.filter(d => $('day-' + d).checked);
      const used = new Set(list.map(c => c.day));
      const day = WEEK.find(d => !train.includes(d) && !used.has(d)) || WEEK.find(d => !used.has(d)) || 'Mon';
      list.push({ day, type: 'treadmill', min: 30, speedKmh: 5, incline: 8, level: 1 });
      renderCardioRows(list, units);
      update();
    });
    $('cardio-list').addEventListener('click', ev => {
      const btn = ev.target.closest('.c-del');
      if (!btn) return;
      const units = $('units').value;
      const i = +btn.closest('.cardio-row').dataset.i;
      const list = readCardio(units); list.splice(i, 1);
      renderCardioRows(list, units);
      update();
    });
    $('cardio-list').addEventListener('change', ev => {
      if (ev.target.dataset.k === 'type') renderCardioRows(readCardio($('units').value), $('units').value); // swap speed/incline vs intensity fields
    });
    $('form').addEventListener('input', update);
    $('form').addEventListener('change', update);
    $('form').addEventListener('submit', ev => ev.preventDefault());
    $('gym').addEventListener('change', () => { buildEquipment($('gym').value); $('swaps').value = '{}'; }); // a new gym starts from its own machine list
    $('panel-nutrition').addEventListener('click', ev => {
      const b = ev.target.closest('[data-set-goal]');
      if (!b) return;
      const g = $('goal-' + b.dataset.setGoal);
      if (g) { g.checked = true; update(); toast(`Switched to ${b.dataset.setGoal === 'bulk' ? 'Bulk' : 'Maingain'} targets`); }
    });
    $('steps-preset').addEventListener('change', () => { if ($('steps-preset').value) $('steps').value = $('steps-preset').value; });
    $('panel-training').addEventListener('click', ev => {
      const sw = ev.target.closest('[data-swap]');
      if (sw && lastPlan) {
        const it = lastPlan.sessions.flatMap(s => s.items).find(x => x.key === sw.dataset.swap);
        if (it && it.alts.length) {
          const swaps = parseJson($('swaps').value, {}); swaps[it.key] = it.alts[0];
          $('swaps').value = JSON.stringify(swaps); update();
        }
        return;
      }
      if (ev.target.closest('[data-reset-swaps]')) { $('swaps').value = '{}'; update(); toast('Swaps reset'); }
    });
    function addWeighIn() {
      const date = $('pg-date').value, raw = parseFloat($('pg-weight').value);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(raw)) { toast('Enter a date and a weight.'); return; }
      const kg = $('units').value === 'imperial' ? raw * 0.45359237 : raw;
      if (kg < 30 || kg > 400) { toast('That weight does not look right.'); return; }
      const log = loadLog().filter(e => e.d !== date);
      log.push({ d: date, w: +kg.toFixed(2) });
      log.sort((x, y) => (x.d < y.d ? -1 : 1));
      if (!saveLog(log.slice(-400))) { toast('Saving is blocked in this browser.'); return; }
      update(); toast('Weigh-in added');
    }
    $('panel-progress').addEventListener('click', ev => {
      const t = ev.target;
      if (t.closest('#pg-add')) { addWeighIn(); return; }
      const del = t.closest('[data-del]');
      if (del) { saveLog(loadLog().filter(e => e.d !== del.dataset.del)); update(); return; }
      const ap = t.closest('[data-apply-adj]');
      if (ap) { $('adjust').value = ap.dataset.applyAdj; $('adjust-date').value = todayStr(); update(); toast('Calories adjusted'); return; }
      if (t.closest('[data-reset-adj]')) { $('adjust').value = '0'; $('adjust-date').value = ''; update(); toast('Adjustment reset'); }
    });
    $('panel-progress').addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'pg-weight') { ev.preventDefault(); addWeighIn(); } });
    // a new goal or cut speed starts a fresh calorie adjustment
    document.querySelectorAll('input[name="goal"], #rate').forEach(el => el.addEventListener('change', () => { $('adjust').value = '0'; $('adjust-date').value = ''; }));

    let theme = 'dark';
    try { theme = localStorage.getItem('pp_theme') || 'dark'; } catch (_) { /* storage blocked */ }
    applyTheme(theme);
    $('btn-theme').addEventListener('click', () => {
      const order = ['auto', 'light', 'dark'];
      theme = order[(order.indexOf(theme) + 1) % 3];
      applyTheme(theme);
      try { localStorage.setItem('pp_theme', theme); } catch (_) { /* storage blocked */ }
    });
    $('tab-nutrition').addEventListener('click', () => selectTab('nutrition'));
    $('tab-training').addEventListener('click', () => selectTab('training'));
    $('tab-log').addEventListener('click', () => selectTab('log'));
    $('tab-today').addEventListener('click', () => selectTab('today'));
    $('tab-progress').addEventListener('click', () => selectTab('progress'));

    $('btn-save').addEventListener('click', () => {
      const p = readState();
      if (!p.name) { toast('Type a name first, then save.'); $('name').focus(); return; }
      const all = loadProfiles(); all[p.name] = p;
      toast(saveProfiles(all) ? `Saved ${p.name}` : 'Saving is blocked in this browser.');
      try { // an unsaved weight log moves to the new lifter
        LIFTER_KEYS().forEach(k => {
          const logs = JSON.parse(localStorage.getItem(k) || '{}');
          if (logs._ !== undefined && logs[p.name] === undefined) { logs[p.name] = logs._; delete logs._; localStorage.setItem(k, JSON.stringify(logs)); }
        });
      } catch (_) { /* storage blocked */ }
      refreshProfiles(p.name);
      cloudQueue(p.name);
      update();
    });
    $('btn-delete').addEventListener('click', () => {
      const nm = $('profile-select').value;
      if (!nm) { toast('Pick a saved lifter to delete.'); return; }
      const all = loadProfiles(); delete all[nm]; saveProfiles(all); refreshProfiles(''); cloudDelete(nm); toast(`Deleted ${nm}`);
    });
    $('profile-select').addEventListener('change', () => {
      const s = loadProfiles()[$('profile-select').value];
      if (s) { writeState(s); update(); toast(`Loaded ${s.name}`); }
    });

    // ---- Export / import a lifter (profile + weigh-ins) as a small .json file
    $('btn-export').addEventListener('click', () => {
      const p = readState();
      const nm = (p.name || '').trim();
      const log = loadLog().filter(e => e && /^\d{4}-\d{2}-\d{2}$/.test(e.d) && isFinite(e.w));
      const data = { app: 'plate-planner', version: 2, exported: todayStr(), profile: p, weights: log, workouts: workouts(), daily: dailyData(), items: dailyItems() };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'plate-planner-' + ((nm || 'lifter').replace(/[^\p{L}\p{N}_-]+/gu, '-').toLowerCase()) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast(`Exported ${nm || 'lifter'}`);
    });
    $('btn-import').addEventListener('click', () => $('import-file').click());
    $('import-file').addEventListener('change', () => {
      const f = $('import-file').files && $('import-file').files[0];
      $('import-file').value = '';
      if (!f) return;
      if (f.size > 1e6) { toast('That file is too big to be a lifter file.'); return; }
      const rd = new FileReader();
      rd.onerror = () => toast('Could not read that file.');
      rd.onload = () => {
        let d = null;
        try { d = JSON.parse(String(rd.result)); } catch (_) { d = null; }
        const p = d && d.app === 'plate-planner' && d.profile && typeof d.profile === 'object' ? d.profile : null;
        if (!p) { toast("That isn't a Plate Planner lifter file."); return; }
        p.name = String(p.name || f.name.replace(/\.json$/i, '').replace(/^plate-planner-/, '') || 'Imported').slice(0, 30);
        writeState(p);
        const s = readState(); s.name = p.name;
        const all = loadProfiles(); all[s.name] = s; saveProfiles(all);
        try { // merge weigh-ins by date (imported value wins)
          const logs = JSON.parse(localStorage.getItem(WLOG_KEY) || '{}');
          const byDate = {};
          (Array.isArray(logs[s.name]) ? logs[s.name] : []).forEach(e => { if (e && e.d) byDate[e.d] = e; });
          (Array.isArray(d.weights) ? d.weights : []).forEach(e => {
            if (e && /^\d{4}-\d{2}-\d{2}$/.test(e.d) && isFinite(e.w) && e.w > 20 && e.w < 400) byDate[e.d] = { d: e.d, w: +e.w };
          });
          logs[s.name] = Object.values(byDate).sort((x, y) => (x.d < y.d ? -1 : 1));
          localStorage.setItem(WLOG_KEY, JSON.stringify(logs));
        } catch (_) { /* storage blocked */ }
        try { // workouts, checklist days and checklist items from a version-2 file
          const mergeKey = (k, fn) => { const all = jget(k, {}); all[s.name] = fn(all[s.name]); jset(k, all); };
          if (Array.isArray(d.workouts)) mergeKey(WO_KEY, cur => {
            const ok = w => w && isDate(w.d) && typeof w.name === 'string' && Array.isArray(w.ex);
            const keep = (Array.isArray(cur) ? cur : []).filter(x => !d.workouts.some(w => ok(w) && w.d === x.d && w.name === x.name));
            return keep.concat(d.workouts.filter(ok).map(w => ({ d: w.d, day: String(w.day || ''), name: String(w.name).slice(0, 40), ex: w.ex.filter(e => e && EX[e.id] && Array.isArray(e.sets)).map(e => ({ id: e.id, n: EX[e.id].n, sets: e.sets.filter(t => Number.isFinite(+t.w) && Number.isFinite(+t.r) && t.r > 0).map(t => ({ w: +t.w, r: Math.round(+t.r) })) })) }))).sort((x, y) => (x.d < y.d ? -1 : 1)).slice(-400);
          });
          if (d.daily && typeof d.daily === 'object') mergeKey(DAILY_KEY, cur => Object.assign({}, cur || {}, Object.fromEntries(Object.entries(d.daily).filter(([k, v]) => isDate(k) && v && typeof v === 'object').map(([k, v]) => [k, { w: Math.max(0, Math.min(40, +v.w || 0)), t: (Array.isArray(v.t) ? v.t : []).map(x => String(x).slice(0, 44)) }]))));
          if (Array.isArray(d.items)) mergeKey(ITEMS_KEY, () => d.items.map(x => String(x).slice(0, 44)).slice(0, 30));
        } catch (_) { /* storage blocked */ }
        refreshProfiles(s.name);
        cloudQueue(s.name);
        update();
        toast(`Imported ${s.name}`);
      };
      rd.readAsText(f);
    });
    $('btn-share').addEventListener('click', () => {
      const url = location.href.split('#')[0] + '#p=' + encodeState(readState());
      history.replaceState(null, '', url);
      const done = () => toast('Link copied — send it to a friend.');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => toast('Copy the link from the address bar.'));
      else toast('Copy the link from the address bar.');
    });
    $('btn-print').addEventListener('click', () => window.print());

    $('lang').addEventListener('change', () => { try { localStorage.setItem('pp_lang', $('lang').value); } catch (_) { /* storage blocked */ } setLang($('lang').value); });
    let lang = 'en';
    try { lang = localStorage.getItem('pp_lang') || ((navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en'); } catch (_) { /* storage blocked */ }
    featuresInit();
    pwaInit();
    motionInit();
    tiltInit();
    cardTilt();
    buildBarbell();
    coverInit();
    cloudInit();
    update();
    setLang(lang);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
