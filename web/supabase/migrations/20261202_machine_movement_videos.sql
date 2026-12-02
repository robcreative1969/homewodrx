-- Demo videos for 45 machine movements (Dec 2 2026). Rob asked to go with Claude's picks.
-- Every video was checked: it embeds, and frames from it show the right machine. Hammer Fitness
-- videos were swapped for clean alternatives (that channel ends some videos on a crude card).
-- Pendulum Calf Raise and Pendulum Reverse Lunge stay without a video (none exists).
-- Only fills movements that still have no video, so it's safe to run twice.

update movements set youtube_url = 'https://www.youtube.com/watch?v=kbmVlw-i0Vs' where slug = 'assisted-dips' and youtube_url is null;  -- Travis Tarrant
update movements set youtube_url = 'https://www.youtube.com/watch?v=H_Z5BBiJxLY' where slug = 'assisted-pull-ups' and youtube_url is null;  -- Fitness & Aquatics at the I.J. & Jeanné Wagner Jewish Community Center
update movements set youtube_url = 'https://www.youtube.com/watch?v=bSehwl925Vg' where slug = 'belt-squat-march' and youtube_url is null;  -- GoalsRx
update movements set youtube_url = 'https://www.youtube.com/watch?v=5noSOOHPZfQ' where slug = 'belt-squat-romanian-deadlift' and youtube_url is null;  -- Brandon Smitley
update movements set youtube_url = 'https://www.youtube.com/watch?v=oZDSYDHv6Pc' where slug = 'belt-squat' and youtube_url is null;  -- IKON Fitness
update movements set youtube_url = 'https://www.youtube.com/watch?v=7Sb0HtOfCaI' where slug = 'cable-chest-fly' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=q4boNkB4uaM' where slug = 'cable-row' and youtube_url is null;  -- Horton Barbell
update movements set youtube_url = 'https://www.youtube.com/watch?v=6DOMUpNJwEM' where slug = 'cable-triceps-pushdown' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=0m8Cw0fHPQw' where slug = 'chest-supported-t-bar-row' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=DJH44Myxnqs' where slug = 'curved-treadmill-run' and youtube_url is null;  -- Woodway Treadmills
update movements set youtube_url = 'https://www.youtube.com/watch?v=mg-THVYiA4w' where slug = 'four-way-hip' and youtube_url is null;  -- Sencio Leisure
update movements set youtube_url = 'https://www.youtube.com/watch?v=qgz4-2rI0AY' where slug = 'ghd-hip-and-back-extension' and youtube_url is null;  -- TrainFTW
update movements set youtube_url = 'https://www.youtube.com/watch?v=RtwVVDS3vAM' where slug = 'glute-ham-raise' and youtube_url is null;  -- Testosterone Nation
update movements set youtube_url = 'https://www.youtube.com/watch?v=qaI8GFJU9aY' where slug = 'hack-squat-calf-raise' and youtube_url is null;  -- FITASTIC
update movements set youtube_url = 'https://www.youtube.com/watch?v=VY8ko6ecfso' where slug = 'hack-squat' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=OQC8nso2aPE' where slug = 'hip-abduction' and youtube_url is null;  -- Vivian Ngo
update movements set youtube_url = 'https://www.youtube.com/watch?v=fpVHoidfg60' where slug = 'hip-adduction' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=yCuAGD3YJ8Q' where slug = 'ladder-climb' and youtube_url is null;  -- Jacobs Ladder
update movements set youtube_url = 'https://www.youtube.com/watch?v=y5RxyrjwKFk' where slug = 'landmine-press' and youtube_url is null;  -- OPEX Fitness
update movements set youtube_url = 'https://www.youtube.com/watch?v=hYo72r8Ivso' where slug = 'landmine-row' and youtube_url is null;  -- PureGym
update movements set youtube_url = 'https://www.youtube.com/watch?v=docorX86lEg' where slug = 'landmine-squat' and youtube_url is null;  -- Fitness 4 Back Pain
update movements set youtube_url = 'https://www.youtube.com/watch?v=gI0cn4DMFFI' where slug = 'leg-extension' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=_opMKu44-js' where slug = 'leg-press-calf-raise' and youtube_url is null;  -- Exercise Healthcare Australia
update movements set youtube_url = 'https://www.youtube.com/watch?v=auin-E6UruA' where slug = 'leg-press' and youtube_url is null;  -- Gymleco
update movements set youtube_url = 'https://www.youtube.com/watch?v=vl5nUdE9mWM' where slug = 'lying-leg-curl' and youtube_url is null;  -- Physique Development
update movements set youtube_url = 'https://www.youtube.com/watch?v=194rGpgZZHA' where slug = 'machine-chest-press' and youtube_url is null;  -- Do Work Factory
update movements set youtube_url = 'https://www.youtube.com/watch?v=WhtxQnm4254' where slug = 'machine-glute-kickback' and youtube_url is null;  -- SIU Rec Center
update movements set youtube_url = 'https://www.youtube.com/watch?v=_YMCT5AQUrA' where slug = 'machine-high-row' and youtube_url is null;  -- Life Fitness / Hammer Strength
update movements set youtube_url = 'https://www.youtube.com/watch?v=_jPpHwTzGTs' where slug = 'machine-hip-thrust' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=9ZZjoyYr-Oo' where slug = 'machine-low-row' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=g7hiWfUH6i8' where slug = 'machine-preacher-curl' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=v0rJuhEa59c' where slug = 'machine-rear-delt-fly' and youtube_url is null;  -- FIT.nl
update movements set youtube_url = 'https://www.youtube.com/watch?v=Anu8s_nkNpM' where slug = 'machine-shoulder-press' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=YG5RHe7xdmw' where slug = 'pec-deck-fly' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=Wz6EjnvifE4' where slug = 'pendulum-squat' and youtube_url is null;  -- Live Lean TV Daily Exercises
update movements set youtube_url = 'https://www.youtube.com/watch?v=eof3StN6jD8' where slug = 'reverse-hack-squat' and youtube_url is null;  -- Joshua David Taubes
update movements set youtube_url = 'https://www.youtube.com/watch?v=_LxQH4o7COk' where slug = 'seated-calf-raise' and youtube_url is null;  -- MyTraining App
update movements set youtube_url = 'https://www.youtube.com/watch?v=6FDNHa-OlVQ' where slug = 'seated-leg-curl' and youtube_url is null;  -- StrengthLog
update movements set youtube_url = 'https://www.youtube.com/watch?v=_tOwwcjNuhg' where slug = 'sled-drag' and youtube_url is null;  -- TrainFTW
update movements set youtube_url = 'https://www.youtube.com/watch?v=2TBOciYPzkk' where slug = 'smith-machine-bench-press' and youtube_url is null;  -- StrengthLog
update movements set youtube_url = 'https://www.youtube.com/watch?v=s3N-i46gR8o' where slug = 'smith-machine-hip-thrust' and youtube_url is null;  -- Courtneyofitness
update movements set youtube_url = 'https://www.youtube.com/watch?v=Y1TBOzPU8vI' where slug = 'smith-machine-squat' and youtube_url is null;  -- YMCA of Greater Des Moines
update movements set youtube_url = 'https://www.youtube.com/watch?v=W5QSoay73s8' where slug = 'stair-climb' and youtube_url is null;  -- SportHouse Athletic Center
update movements set youtube_url = 'https://www.youtube.com/watch?v=97NbelB5yvQ' where slug = 'standing-calf-raise' and youtube_url is null;  -- Canadian Protein
update movements set youtube_url = 'https://www.youtube.com/watch?v=rWNs__eIRtU' where slug = 'vertical-climb' and youtube_url is null;  -- Decater Performance and Fitness
