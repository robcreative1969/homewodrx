-- Treadmill Sprint Intervals: add an incline tip for a hill-sprint feel (Rob, Dec 2 2026).
-- Replaces the tips list as a whole, so running it twice is harmless.

update movements m
set tips = r.tips
from json_populate_record(null::movements, $json$
{
  "tips": [
    "Clip on the safety key before you start.",
    "Change the speed with the buttons. Never jump on or off a moving belt.",
    "Give the belt a few seconds to reach sprint speed, and start your timer once it's there.",
    "For a hill sprint feel, set an incline of 4–6% or more and lower the speed a little.",
    "Run tall, with a quick, light stride under your hips. Don't hold the handrails.",
    "Drop to an easy walk between intervals instead of stopping the belt."
  ]
}
$json$::json) as r
where m.slug = 'treadmill-sprint-intervals';
