// Where each demo video first shows the move, in seconds, for quick looks: the Demo button
// on workout mode's Ready screen and the warm-up's How. Movement and stretch pages still play
// from the start. Found by checking each video's chapters and frames (Rob, Dec 8 2026).
// Videos that start on the move right away aren't listed.

const STARTS: Record<string, number> = {
  "CKMDy9NeA7U": 82, // mace-shield-cast (setup talk first)
  "PLsblWp06Lk": 21, // mace-lunge-and-chop (setup talk first)
  // TRX movement demos (Dec 13 2026)
  "6lz50VGSdP8": 5, // trx-i-raise (logo card first)
  "3lxfMuEI5CY": 8, // trx-suspended-lunges (title card first)
  "v_02U_cWEos": 5, // trx-sprinter-start (intro first)
  "zglL3qPlqq0": 30, // trx-fallout (explanation first)
  "hI99cke7ObU": 45, // trx-burpee (setup talk first)
  "fGKMchSmj7c": 3, // kb-clean-press (new short demo)
  "RU88iqRVunk": 4, // russian-kettlebell-swings (new short demo)
  "r7Of03DkVMA": 3, // supine-hamstring-stretch (new short demo)
  "ayQoxw8sRTk": 4, // downward-dog (new short demo)
  "SkQhKf74nZk": 7, // thread-the-needle (new short demo)
  "B0lIgT5PHc8": 10, // ski-erg (new short demo)
  "Rg8L0_ZDick": 4, // happy-baby (new short demo)
  "9R-3UT1Vd9o": 42, // 1-mile-run, 100m-sprint, 200m-run
  "ZN0J6qKCIrI": 45, // 1000m-row, 500m-row, row-for-calories
  "qeqofno2lSM": 52, // ab-wheel-rollout
  "kpoQl-POgKQ": 22, // air-bike, air-bike-calories, air-bike-intervals
  "A0r8ploEnZY": 32, // archer-push-ups
  "kbmVlw-i0Vs": 76, // assisted-dips
  "H_Z5BBiJxLY": 34, // assisted-pull-ups
  "jBmarLD4Nog": 35, // banded-glute-kickback
  "xSCCtUsSfHI": 40, // banded-overhead-press
  "kZDAZFxA3-c": 120, // banded-pull-aparts
  "3CEmHJXbNpc": 98, // bar-hang
  "gaA5Ey5Few0": 8, // bar-muscle-up
  "QZEqB6wUPxQ": 45, // barbell-curl
  "YO98hq3vX7g": 52, // barbell-reverse-curl
  "bSehwl925Vg": 63, // belt-squat-march
  "5noSOOHPZfQ": 54, // belt-squat-romanian-deadlift
  "1we3bh9uhqY": 35, // bicycle-crunches
  "V5sVIibfits": 80, // bike-erg
  "5pN5N2AOo1Y": 75, // box-jump-step-down, box-jumps
  "LmzygNGaJSM": 53, // burpees, squat-thrusts, tuck-jump-burpees
  "P3vBVjyF1nk": 74, // cable-front-raise
  "bVrmtCI00Ys": 74, // cable-glute-kickback
  "Okl64XegSu0": 30, // cable-high-curl
  "0TxfJCE8yqU": 26, // cable-internal-rotation
  "eQ_NBB6OBH4": 36, // cable-low-to-high-fly
  "_mjGPy0KXvU": 3, // cable-low-to-high-lift
  "t4hUKxXI9J0": 80, // cable-single-arm-fly
  "G4zuP-JBOvk": 72, // cable-step-up
  "r34PR1mxzmU": 4, // cable-straight-arm-pulldown
  "6DOMUpNJwEM": 27, // cable-triceps-pushdown
  "tITm7RLfQUY": 5, // chest-to-bar-pull-ups
  "EYwWCgM198U": 9, // clapping-push-ups
  "8miqQQJEsO0": 6, // clean-and-jerks
  "E2z5zK5V-MM": 43, // clean-pull, power-cleans
  "g8mCJDtD2DQ": 50, // curtsy-lunges
  "6Z15_WdXmVw": 10, // db-arnold-press
  "XE_pHwbst04": 24, // db-bicep-curls
  "QENKPHhQVi4": 125, // db-chest-fly
  "7FYVO57z_ns": 7, // db-front-raises
  "t_lYFd8pl1M": 35, // db-pullover
  "3VXmecChYYM": 4, // db-romanian-deadlift, romanian-deadlift, romanian-deadlift-bodyweight
  "KP1sYz2VICk": 54, // db-shoulder-press, kb-overhead-press, overhead-press
  "SKPab2YC8BE": 42, // decline-push-ups
  "K_ftgRYit5U": 122, // deficit-push-ups
  "moyFIvRrS0s": 40, // dragon-flag
  "52Xai_rYsQI": 40, // dumbbell-split-cleans
  "C7W7T6VmsvI": 68, // dumbbell-squat-cleans
  "MKjmWlk0LaM": 15, // echo-bike
  "ANVdMDaYRts": 46, // flutter-kicks
  "mg-THVYiA4w": 13, // four-way-hip
  "sPIGlDyPPyQ": 41, // gasser
  "qgz4-2rI0AY": 7, // ghd-hip-and-back-extension
  "RtwVVDS3vAM": 62, // glute-ham-raise
  "SJ3WqnnyvcQ": 11, // hanging-hip-touches
  "WEtdoJmBNLI": 31, // hill-sprints
  "OQC8nso2aPE": 54, // hip-abduction
  "UOhwi1PgSOg": 8, // jumping-pull-ups, kipping-pull-ups
  "zTmdJVbkirA": 45, // kb-figure-8
  "oF-T5roO9zk": 50, // kb-halo
  "IyQAMOV0WAc": 28, // kb-rows
  "o0rblOFkuho": 64, // kb-single-leg-deadlift
  "GM7RMgfcYfc": 12, // kb-sumo-deadlift-high-pull, sumo-deadlift-high-pulls
  "jgKFttG0Z7I": 14, // kb-turkish-get-up
  "F57SgTZ-frg": 5, // l-pull-ups
  "yCuAGD3YJ8Q": 26, // ladder-climb
  "docorX86lEg": 44, // landmine-squat
  "vl5nUdE9mWM": 84, // lying-leg-curl
  "_YMCT5AQUrA": 62, // machine-high-row
  "_jPpHwTzGTs": 2, // machine-hip-thrust
  "fbEzpx3f_ts": 100, // medicine-ball-clean
  "_e9vFU9-tkc": 40, // nordic-hamstring-curls
  "eZvy51ucmOc": 22, // power-snatches
  "hcTILl3cVkQ": 28, // prone-cobra
  "WMOi8e08Pgo": 42, // push-jerks
  "FQc7whdE5FI": 84, // ring-dips
  "UfxFmuDCuLA": 25, // sandbag-clean
  "bKrzGYlIuBw": 66, // sandbag-clean-to-press
  "Ddd5PpK1e_Y": 52, // sandbag-front-load-reverse-lunge
  "0QP5aBFmYCE": 34, // sandbag-get-up
  "Btl42w4RG9s": 35, // sandbag-rotational-lunge
  "mzBkE1bPCBI": 50, // sandbag-shouldering
  "rbY3SZs-t8E": 39, // sandbag-shouldering-squat
  "rgknBcRZSRQ": 32, // sandbag-side-to-side-deadlift
  "NXr4Fw8q60o": 45, // side-plank
  "qnwtbbj2ju0": 5, // single-arm-lat-pulldown
  "n9aGLHfSf_s": 10, // sissy-squats
  "aMlTe3avTB4": 20, // sit-ups
  "9_jLW6VkU8A": 8, // skaters
  "9XRRXaUpnLk": 18, // sled-push
  "s3N-i46gR8o": 80, // smith-machine-hip-thrust
  "Y1TBOzPU8vI": 54, // smith-machine-squat
  "W5QSoay73s8": 20, // stair-climb
  "97NbelB5yvQ": 60, // standing-calf-raise
  "wFmsey-suq0": 96, // swimming
  "kjYuPnmMjfo": 155, // toes-to-bar
  "56hogeADi5U": 21, // treadmill-sprint-intervals
  "rWNs__eIRtU": 33, // vertical-climb
  "_KfCGKfP1_g": 38, // wall-balls
  "JaZNYM3zAP0": 36, // wall-sit
  "8n-Kw3piLpo": 18, // weighted-pull-ups
  "Va6XjAKEoYE": 85, // wide-push-ups
  "33-GE3x-xQM": 20, // ankle-rocks
  "sDh9Y0AHYMI": 6, // banded-shoulder-distraction
  "NnbvPeAIhmA": 125, // bridge-pose
  "B6tb4TncKhY": 45, // butterfly-stretch
  "r7uBNVlLC-o": 18, // camel-pose
  "y39PrKY_4JM": 100, // cat-cow-stretch
  "eqVMAPM00DM": 30, // child-s-pose
  "ekJzJTnd43s": 49, // chin-tucks
  "n6jrC6WeF84": 30, // cobra-pose
  "d9pOjXCKGN8": 28, // couch-stretch
  "9kfnyadRnsc": 24, // cow-face-arms
  "aVtKJ6hSKwo": 22, // cross-body-shoulder-stretch
  "sWqeQMtwcxU": 62, // eagle-arms
  "aoB5L6AxckU": 20, // extended-side-angle
  "dUuZLrUOmhU": 18, // frog-stretch
  "gTjRgU8M_B0": 8, // half-split
  "Q-oOYQipCg8": 31, // hip-circles
  "Ox8K3WU78xE": 34, // kneeling-shin-stretch
  "0_RO8NbdKBc": 26, // levator-scapulae-stretch
  "-6MGjYmHdYQ": 45, // lizard-pose
  "OfJl_jhJcWw": 110, // low-lunge-crescent-pose
  "0_zPqA65Nok": 45, // pigeon-pose
  "X27ASvkYUUc": 18, // pnf-chest-stretch
  "IRMlfbDZGgE": 40, // pnf-glute-stretch
  "JRQBmPRHSYk": 30, // pnf-hamstring-stretch
  "0TRd1Qdn3nk": 10, // pnf-hip-flexor-stretch
  "caSKp2Zw0JE": 8, // pnf-quad-stretch
  "vjhQCfF5Y-g": 27, // prayer-wrist-stretch
  "oN0Erl16nM4": 14, // revolved-low-lunge
  "LQVfMP-d0A8": 14, // scalene-stretch
  "-Mirm7LKvKk": 67, // seated-forward-fold
  "Zi3hKf_M_Ds": 15, // seated-straddle-stretch
  "u4o0Fz6MFe0": 65, // soleus-stretch
  "ctk5-eLoqHg": 20, // standing-forward-fold
  "mKC3IeldPOc": 80, // supine-spinal-twist
  "KDVVUKTi3qc": 70, // thoracic-rotations
  "2uI_adZ1png": 26, // upper-trap-stretch
  "BzPzDuIn1PA": 5, // wall-biceps-stretch
  "5rT--p_cLOc": 125, // warrior-i
  "4Ejz7IgODlU": 85, // warrior-ii
};

/** Seconds to skip for a quick look at this video, or undefined to play from the start. */
export function quickStart(videoId: string): number | undefined {
  return STARTS[videoId] || undefined;
}
