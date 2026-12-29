/* ================= guide: form help, videos and ready-made workouts for each demo =================
   Content only. Videos are real YouTube results found while building this (picked by title, not watched
   end to end): if one is ever removed, the "Find videos on YouTube" search below it still works. */
const GUIDE = (() => {
  'use strict';
  const AREA = {
    Chest: ['pushup', 'inclinepush', 'wallpush', 'dbbench', 'incline', 'bench', 'chestpress', 'pecdeck', 'fly'],
    Back: ['pulldown', 'assisted', 'pullup', 'cablerow', 'csrow', 'onearm', 'bbrow', 'facepull'],
    Shoulders: ['ohp', 'machinepress', 'dbpress', 'lateral', 'reardelt'],
    Arms: ['pushdown', 'ohext', 'dip', 'hammer', 'cablecurl', 'curl'],
    Legs: ['goblet', 'goblet-box', 'squat', 'hack', 'legpress', 'rdl', 'rdlbb', 'trapbar', 'deadlift', 'pullthrough', 'hipthrust', 'bridge', 'bulgarian', 'split', 'lunge', 'revlunge', 'stepup', 'legext', 'lyingcurl', 'seatedcurl', 'calf', 'sitstand', 'gobletsit', 'wallsit', 'slr', 'quadset', 'sideleg', 'clamshell', 'abduction', 'legpress-part', 'lowstep', 'balance'],
    Core: ['sideplank', 'plank', 'deadbug', 'birddog', 'pallof', 'cablecrunch', 'kneeraise', 'abwheel', 'carry'],
    Posture: ['chintuck', 'squeeze', 'doorstretch', 'softknees', 'backext'],
    Cardio: ['incline-walk', 'run', 'bike', 'rower', 'elliptical', 'stairs', 'walk'],
  };
  const AREA_OF = {};
  for (const [a, ids] of Object.entries(AREA)) for (const id of ids) AREA_OF[id] = a;

  // What kind of equipment it is decides the "start light" advice and the order in the picker (machines first).
  const TYPE = {};
  for (const [t, ids] of Object.entries({
    machine: ['chestpress', 'pecdeck', 'machinepress', 'pulldown', 'assisted', 'dip', 'cablerow', 'legpress', 'hack', 'legext', 'lyingcurl', 'seatedcurl', 'calf', 'pushdown', 'cablecurl', 'facepull', 'pullthrough', 'cablecrunch', 'pallof', 'fly', 'hipthrust', 'reardelt', 'abduction', 'legpress-part'],
    dumbbell: ['goblet', 'goblet-box', 'gobletsit', 'rdl', 'incline', 'dbbench', 'dbpress', 'lateral', 'ohext', 'hammer', 'curl', 'csrow', 'onearm', 'bulgarian', 'carry'],
    barbell: ['squat', 'rdlbb', 'deadlift', 'trapbar', 'bench', 'ohp', 'bbrow'],
    body: ['pushup', 'inclinepush', 'wallpush', 'sitstand', 'slr', 'sideleg', 'clamshell', 'lowstep', 'bridge', 'pullup', 'stepup', 'lunge', 'revlunge', 'split', 'kneeraise', 'abwheel', 'birddog', 'deadbug', 'backext'],
    gentle: ['chintuck', 'doorstretch', 'squeeze', 'softknees', 'quadset'],
    hold: ['plank', 'sideplank', 'wallsit', 'balance'],
    cardio: ['incline-walk', 'run', 'bike', 'rower', 'elliptical', 'stairs', 'walk'],
  })) for (const id of ids) TYPE[id] = t;
  const ASK_STAFF = new Set(['squat', 'rdlbb', 'deadlift', 'trapbar', 'bench', 'ohp', 'bbrow', 'pullup', 'abwheel', 'bulgarian']);

  const START = {
    machine: 'Put the pin in the lightest plate and do 10 slow reps. If the last 2 felt easy, go up one plate next set.',
    dumbbell: 'Pick light dumbbells you can lift for 10 slow reps. The last 2 should feel hard, with your form still perfect.',
    barbell: 'Start with the empty bar and ask a staff member to watch your first sets before you add any plates.',
    body: 'Use the easiest version and add reps before you make it harder.',
    hold: 'Hold for 10-20 seconds with perfect form, then add 5 seconds each week.',
    gentle: 'Go gently. You should feel a light stretch or a little effort, never pain.',
    cardio: 'Start easy. You should be able to talk in full sentences.',
  };
  const BREATH = 'Breathe out as you push or pull and in as you lower. Never hold your breath.';
  const TEMPO = 'Lift in about 1 second and lower in about 2 seconds. No swinging and no bouncing.';

  const MISTAKES = {
    goblet: ['Heels lifting off the floor', 'Knees caving inward'],
    'goblet-box': ['Dropping onto the box and relaxing', 'Heels lifting off the floor'],
    squat: ['Knees caving inward as you stand up', 'Rounding your lower back at the bottom'],
    hack: ['Your lower back lifting off the pad', 'Locking your knees hard at the top'],
    legpress: ['Lowering so far that your hips curl off the seat', 'Locking your knees at the top'],
    rdl: ['Rounding your back', 'Bending your knees so much that it becomes a squat'],
    rdlbb: ['Letting the bar drift away from your legs', 'Rounding your back'],
    trapbar: ['Jerking the bar off the floor', 'Rounding your back'],
    deadlift: ['Pulling with your arms before your legs push', 'Letting the bar swing away from your legs'],
    pullthrough: ['Squatting instead of pushing your hips back', 'Leaning back at the top'],
    hipthrust: ['Pushing with your lower back instead of your glutes', 'Letting your ribs flare up'],
    bridge: ['Arching your lower back at the top', 'Pushing through your toes instead of your heels'],
    bulgarian: ['Standing too close to the bench', 'Your front knee collapsing inward'],
    split: ['Your front knee drifting far past your toes', 'Leaning your chest forward'],
    lunge: ['Short steps that put the load on your knee', 'Letting the front knee cave in'],
    revlunge: ['Leaning forward', 'Stepping back too short'],
    stepup: ['Pushing off the back foot', 'Letting your knee cave in'],
    legext: ['Swinging the weight up', 'Lifting your hips off the seat'],
    lyingcurl: ['Lifting your hips off the pad', 'Swinging the weight with momentum'],
    seatedcurl: ['Letting the weight stack slam down', 'Lifting out of the seat'],
    calf: ['Bouncing at the bottom', 'Bending your knees to cheat'],
    inclinepush: ['Sagging hips', 'Flaring your elbows straight out'],
    pushup: ['Hips sagging or piking up', 'Flaring your elbows straight out'],
    dbbench: ['Bouncing the weights off your chest', 'Lifting your hips off the bench'],
    incline: ['Setting the bench too steep, so it becomes a shoulder press', 'Letting the dumbbells drift wide'],
    bench: ['Bouncing the bar off your chest', 'Lifting your hips or shoulders off the bench'],
    chestpress: ['Shrugging your shoulders up', 'Letting your back come off the pad'],
    ohp: ['Leaning back and arching your lower back', 'Flaring your ribs'],
    machinepress: ['Arching your back to push', 'Shrugging toward your ears'],
    dbpress: ['Arching your lower back', 'Letting the dumbbells drift forward'],
    lateral: ['Swinging your body to lift the weights', 'Raising your hands higher than your shoulders'],
    pecdeck: ['Pulling with your arms instead of squeezing your chest', 'Letting your shoulders roll forward'],
    fly: ['Bending and straightening your elbows, which turns it into a press', 'Using so much weight that you lose control'],
    pushdown: ['Letting your elbows drift forward', 'Leaning your whole body over the bar'],
    ohext: ['Flaring your elbows out wide', 'Arching your lower back'],
    dip: ['Dropping too fast', 'Letting your shoulders roll forward at the bottom'],
    pulldown: ['Leaning far back and swinging', 'Pulling the bar behind your neck'],
    assisted: ['Swinging or kicking for momentum', 'Not lowering all the way to straight arms'],
    pullup: ['Kicking your legs for momentum', 'Stopping halfway down'],
    cablerow: ['Rocking your whole body back and forth', 'Shrugging your shoulders'],
    csrow: ['Lifting your chest off the pad', 'Shrugging the weights up'],
    onearm: ['Twisting your body to lift', 'Rounding your back'],
    bbrow: ['Standing up as you pull', 'Rounding your back'],
    facepull: ['Pulling toward your chin or neck instead of your eyes', 'Leaning back'],
    reardelt: ['Pulling with your arms instead of your shoulders', 'Shrugging'],
    hammer: ['Swinging your body', 'Letting your elbows drift forward'],
    cablecurl: ['Leaning back', 'Letting your elbows drift forward'],
    curl: ['Swinging your body', 'Lifting your elbows'],
    sideplank: ['Your hips sagging down', 'Rolling your body forward or back'],
    plank: ['Hips sagging or piking up', 'Holding your breath'],
    deadbug: ['Your lower back lifting off the floor', 'Moving too fast'],
    birddog: ['Your hips twisting open', 'Arching your lower back'],
    pallof: ['Letting the cable twist you', 'Leaning away from the machine'],
    cablecrunch: ['Pulling with your arms', 'Sitting back onto your heels'],
    kneeraise: ['Swinging your legs', 'Using momentum instead of your abs'],
    abwheel: ['Letting your hips sag', 'Rolling out too far too soon'],
    carry: ['Leaning to one side', 'Shrugging your shoulders up'],
    sitstand: ['Dropping the last part onto the box', 'Letting your knees fall inward', 'Snapping your knees straight at the top'],
    gobletsit: ['Dropping the last part onto the box', 'Letting your knees fall inward', 'Going up in weight before your knee has had a quiet day after'],
    wallsit: ['Sliding down too far, so your knees bend past 90°', 'Holding your breath'],
    slr: ['Letting the knee bend as you lift', 'Arching your lower back', 'Swinging the leg up fast'],
    quadset: ['Holding your breath', 'Lifting the whole leg instead of pressing the knee down'],
    sideleg: ['Rolling your hips back', 'Turning your toes up to the ceiling'],
    clamshell: ['Rolling your hips back to open wider', 'Letting your feet come apart'],
    abduction: ['Swinging the pads out', 'Letting the plates slam as you come back'],
    'legpress-part': ['Lowering past 90°', 'Locking your knees at the top', 'Letting your knees fall inward'],
    lowstep: ['Pushing off the back foot', 'Letting your knee fall inward', 'Dropping down instead of stepping down'],
    balance: ['Locking the knee you stand on', 'Letting that knee fall inward', 'Turning your body on a planted foot'],
    wallpush: ['Letting your hips sag', 'Shrugging your shoulders up'],
    squeeze: ['Shrugging your shoulders up', 'Pushing your ribs forward'],
    softknees: ['Bending so much that it becomes a squat', 'Pushing your hips forward again after a few seconds'],
    chintuck: ['Tipping your head up or down instead of sliding it back', 'Pushing so hard that your neck aches'],
    doorstretch: ['Arching your lower back to get further', 'Shrugging your shoulders up to your ears'],
    backext: ['Coming up past a straight line', 'Rounding your back and dropping down fast'],
    'incline-walk': ['Holding the rails and leaning back', 'Walking too fast with short, stiff steps'],
    run: ['Landing with your foot far in front of you', 'Starting too fast'],
    bike: ['A saddle so low that your knees bend a lot at the top', 'Gripping the handlebars hard'],
    rower: ['Pulling with your arms first', 'Rounding your back at the start of the stroke'],
    elliptical: ['Leaning on the handles', 'Rising onto your toes'],
    stairs: ['Leaning on the rails', 'Climbing on your toes'],
    walk: ['Slouching or looking down at your phone', 'Short, shuffling steps'],
  };

  // [video id, title as it appears on YouTube]. Exercises without an entry get the search link only.
  const YT = {
    chestpress: ['4YpxZXFADmc', 'How to Adjust & Use the Chest Press Machine Correctly'],
    pulldown: ['rpkWBC1gCcE', "Beginner's Guide: Lat Pull-Down (Step-by-Step Exercise Tutorial)"],
    pecdeck: ['hZ0CGRaKwbQ', 'Pec Deck / Chest Fly: How To'],
    machinepress: ['yUPzAHvgx40', 'Machine Shoulder Press: How To'],
    cablerow: ['oFtfkSElE0s', 'Seated Cable Row: How to'],
    legpress: ['7p84pgtt0Ug', 'Seated Leg Press for beginners'],
    legext: ['ECt7bZ9zc4c', 'Seated Leg Extension: How To'],
    lyingcurl: ['kLJlqfn_bDM', 'Lying Leg Curl: How To'],
    seatedcurl: ['Z5pRnXaCjpM', 'Seated Leg Curl: How To'],
    hipthrust: ['UVucPKyQVLU', 'Hip Thrust Machine Quick Tutorial'],
    calf: ['KRJIKsY02nE', 'Standing Calf Raise Tutorial for Beginners'],
    pushdown: ['K--j4Qh9d2s', 'Cable Rope Triceps Pushdown - Proper Form'],
    cablecurl: ['pEVXvlVKm80', 'Cable Bicep Curl: How To'],
    dip: ['yP6bZ-yxwGg', 'How to use an Assisted Dip Machine'],
    assisted: ['lGCl8kVa6-c', 'Beginner Guide To The Assisted Pull Up Machine!'],
    hack: ['hrciyIRwFzs', 'HOW TO USE THE HACK SQUAT'],
    cablecrunch: ['0KEP6A1deBE', 'Exercise Tutorial: Kneeling Cable Crunch'],
    incline: ['wDQ_ADlx4WE', 'How To Do Incline Dumbbell Bench Press For Beginners'],
    lateral: ['XPPfnSEATJA', 'How to do a Dumbbell Lateral Raise'],
    hammer: ['JoF6iPSStCw', 'How to Do a Hammer Curl Correctly'],
    facepull: ['eTCBSFlCJ_s', 'How to do a Face Pull'],
    goblet: ['NU8oNOGi6No', 'Goblet Squats for Beginners'],
    'goblet-box': ['NU8oNOGi6No', 'Goblet Squats for Beginners'],
    rdl: ['hQgFixeXdZo', 'Dumbbell Romanian (RDL) Deadlift | TECHNIQUE for Beginners'],
    plank: ['BQu26ABuVS0', 'How to Plank Properly for Beginners - Step By Step Tutorial'],
    deadbug: ['bxn9FBrt4-A', 'How to do a Dead Bug'],
    ohext: ['opAqldj0s1o', 'Overhead Dumbbell Triceps Extension'],
    inclinepush: ['DhXlLypHyUw', 'Inclined push ups for beginners'],
    csrow: ['ro2vfHfD0DQ', 'How To Do A Chest Supported Dumbbell Row Correctly'],
    'incline-walk': ['Ii71nAaRc_8', 'Incline Walking On The Treadmill (Tutorial + Tips)'],
    bike: ['z99qyGHnFLI', 'How to Use a Stationary Bike'],
    rower: ['baZMmjWvFU0', 'How to Use a Rowing Machine (Proper Form for Beginners)'],
    elliptical: ['mNM01g9wLy4', 'How to Use an Elliptical Trainer'],
    stairs: ['6eMPlQ95gXI', 'How To Properly Use The Stepmill And Stair Climber'],
    reardelt: ['EvE4MoJaDHw', 'How to do Reverse Fly for Rear Delts on Pec Deck Fly'],
    birddog: ['KA0ekfSePrQ', 'How to do a Bird Dog Exercise'],
    chintuck: ['gIBoxQ6AlS0', 'How To Do Chin Tucks Exercise Correctly'],
    doorstretch: ['YAtrTy1C2Fs', 'Doorway Chest Stretch'],
    backext: ['xyV2rF8ismg', 'How To Do An Incline 45 Degree Back Extension'],
  };

  const PRESETS = [
    { name: 'Chest and arms', ids: ['chestpress', 'pecdeck', 'incline', 'pushdown', 'cablecurl', 'hammer'] },
    { name: 'Back and shoulders', ids: ['pulldown', 'cablerow', 'assisted', 'machinepress', 'lateral', 'facepull'] },
    { name: 'Legs and core', ids: ['legpress', 'legext', 'lyingcurl', 'hipthrust', 'calf', 'plank'] },
    { name: 'Full body, 30 minutes', ids: ['chestpress', 'pulldown', 'legpress', 'machinepress', 'cablerow', 'plank'] },
  ];

  const BASICS = [
    ['Before you go', 'Wear trainers and loose clothes, bring water and a small towel, and eat something light 1-2 hours before.'],
    ['Ask for the induction', 'Most gyms show new members the machines for free. Ask a staff member to check your seat and pad settings the first time you use each machine.'],
    ['Warm up for 5 minutes', 'Easy bike or incline walk, then one very light set of your first exercise.'],
    ['Set up the machine', 'Use the picture on the machine to set the seat and pads. On chest and shoulder machines the handles start level with your chest or shoulders. On leg machines your knee lines up with the machine’s pivot point.'],
    ['Choose the weight', 'Put the pin in the lightest plate and do 10 slow reps. The last 2 should feel hard while your form stays perfect. If they felt easy, go up one plate next set.'],
    ['Move slowly', TEMPO],
    ['Breathe', BREATH],
    ['Rest between sets', 'Rest 60-90 seconds. The app starts a timer when you tick a set.'],
    ['Gym manners', 'Wipe the seat and handles when you finish, put dumbbells and plates back, and let others work in between your sets.'],
    ['Pain', 'Muscle burn and tiredness are normal. Sharp or joint pain is not: stop, lower the weight or skip that exercise, and ask staff. See a doctor if it continues.'],
  ];

  // The Studio: short on-demand reformer classes, picked for losing weight. An optional list of its own, on top of the plan:
  // nothing here changes a gym session or a walk. `min` is what gets logged; you can change it.
  const STUDIO = [
    { id: 'beginner', name: 'Beginner class', length: '10-20 min', min: 15, when: 'Your first 2 or 3 visits', why: 'Learning the reformer: the springs, the straps and the foot bar.', how: 'Pick a beginner class on the Pilates kiosk. Short and slow is right.' },
    { id: 'athletic', name: 'Athletic conditioning', length: 'About 20 min', min: 20, when: 'On a day you don’t lift', top: true, why: 'Weight loss. It works the whole body, so it should burn the most of these four.', how: 'Pick athletic conditioning on the Pilates kiosk. Stay at beginner level until 20 minutes feels easy.' },
    { id: 'core', name: 'Core burn', length: '10-15 min', min: 15, when: 'After Upper A or B', why: 'A stronger stomach and lower back. It won’t burn belly fat by itself: your food and walks do that.', how: 'Pick core burn on the Pilates kiosk, at beginner level first.' },
    { id: 'cooldown', name: 'After-exercise cooldown', length: 'About 10 min', min: 10, when: 'After Lower A or B', why: 'Loosening up after leg day. It isn’t for burning calories.', how: 'Pick the after-exercise cooldown on the Pilates kiosk. Nothing in it should feel hard.' },
  ];

  // "Make it yours": extra exercises for the areas you want to grow (machines first), and gentler swaps for sore spots.
  // A swap takes the first option that is not already in that session. Not medical advice: the app says so where you set it.
  const BONUS = {
    Chest: ['pecdeck', 'chestpress', 'incline', 'inclinepush'],
    Arms: ['cablecurl', 'pushdown', 'hammer', 'ohext', 'curl'],
    Shoulders: ['lateral', 'facepull', 'reardelt', 'machinepress'],
    Back: ['cablerow', 'pulldown', 'csrow', 'facepull'],
    Legs: ['legpress', 'seatedcurl', 'calf', 'hipthrust', 'legext'],
    Core: ['cablecrunch', 'plank', 'deadbug', 'pallof'],
  };
  const EASY = {
    knee: { legext: ['seatedcurl', 'bridge'], hack: ['legpress'], goblet: ['legpress'], 'goblet-box': ['legpress'], squat: ['legpress'], bulgarian: ['hipthrust', 'bridge'], split: ['bridge', 'hipthrust'], lunge: ['bridge', 'hipthrust'], revlunge: ['bridge', 'hipthrust'], stepup: ['bridge', 'hipthrust'] },
    back: { rdl: ['bridge', 'seatedcurl'], rdlbb: ['bridge', 'legpress'], deadlift: ['legpress', 'bridge'], trapbar: ['legpress', 'bridge'], pullthrough: ['bridge', 'legpress'], bbrow: ['csrow', 'cablerow'], onearm: ['csrow', 'cablerow'], cablecrunch: ['plank', 'deadbug'], backext: ['birddog', 'bridge'], abwheel: ['plank'], carry: ['plank'], ohp: ['machinepress'] },
    shoulder: { machinepress: ['facepull', 'reardelt'], dbpress: ['facepull', 'reardelt'], ohp: ['facepull', 'reardelt'], dip: ['pushdown', 'ohext'], bench: ['chestpress'], incline: ['chestpress'], fly: ['pecdeck'], pecdeck: ['chestpress'] },
  };
  const EASY_KINDS = [['knee', 'Knees'], ['back', 'Lower back'], ['shoulder', 'Shoulders']];

  const search = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
  const cache = new Map();
  function of(m) {
    if (!m) return null;
    let g = cache.get(m.id);
    if (g) return g;
    const type = TYPE[m.id] || 'body';
    const v = YT[m.id];
    g = {
      area: AREA_OF[m.id] || m.g,
      type,
      askStaff: ASK_STAFF.has(m.id),
      mistakes: MISTAKES[m.id] || [],
      start: START[type],
      breath: type === 'hold' || type === 'gentle' ? 'Breathe slowly and steadily the whole time.' : type === 'cardio' ? '' : BREATH,
      tempo: type === 'hold' || type === 'gentle' || type === 'cardio' ? '' : TEMPO,
      video: v ? { url: 'https://www.youtube.com/watch?v=' + v[0], title: v[1] } : null,
      search: search(type === 'cardio' ? `how to use ${m.name.toLowerCase()} beginner` : `${m.name} ${type === 'machine' ? 'machine how to use' : 'proper form'} beginner`),
    };
    cache.set(m.id, g);
    return g;
  }
  // Machines first, then dumbbells, then anything that needs a staff member to watch.
  const rank = (m) => (ASK_STAFF.has(m.id) ? 2 : TYPE[m.id] === 'dumbbell' ? 1 : 0);
  return {
    of, rank, search, presets: PRESETS, basics: BASICS, studio: STUDIO, areas: Object.keys(AREA), muscles: Object.keys(AREA).filter((a) => a !== 'Cardio' && a !== 'Posture'),
    bonus: (a) => BONUS[a] || [], avoid: (kinds) => new Set(kinds.flatMap((k) => Object.keys(EASY[k] || {}))), easy: (kind, id) => (EASY[kind] && EASY[kind][id]) || null, easyKinds: EASY_KINDS,
    area: (m) => AREA_OF[m.id] || m.g,
    _data: { AREA_OF, TYPE, MISTAKES, YT, PRESETS, BONUS, EASY },
  };
})();
