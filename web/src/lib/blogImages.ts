// Cover image for each blog post: shown on the blog cards and at the top of the article.
// Files live in public/images/blog/<slug>.jpg (1280×720). Posts without an entry show no image.
// A replaced image gets a new file name (file: "<slug>-2") so no browser or share preview keeps the old one.

export type BlogImage = { alt: string; credit?: string; file?: string };

const IMAGES: Record<string, BlogImage> = {
  "best-gear-car-vacation": { alt: "A woman stretching beside an open hatchback packed with a kettlebell, bands and a jump rope at a mountain overlook" },
  "best-home-gym-equipment": { alt: "A man sliding a bumper plate onto the end of a racked barbell in a two-car garage gym", file: "best-home-gym-equipment-2" },
  "bodyweight-benchmark-wods": { alt: "A woman doing push-ups on the grass in a park at sunrise" },
  "box-jumps-vs-step-ups": { alt: "One athlete doing a box jump while another does a step-up" },
  "budget-home-gym-under-500": { alt: "A man doing a dumbbell bench press in a simple basement home gym with kettlebells, rings and a pull-up bar" },
  "building-garage-gym": { alt: "A man laying rubber floor mats in an empty garage next to a half-built rack" },
  "case-for-logging-workouts": { alt: "A woman writing in a training notebook after a workout" },
  "choosing-kettlebell-weight": { alt: "A woman crouching beside three kettlebells of different sizes in her garage gym, choosing one" },
  "choosing-a-pull-up-bar": { alt: "A woman doing a pull-up on a sturdy rig bar" },
  "cindy-strategy-scaling": { alt: "A woman doing push-ups in a garage gym" },
  "day-by-day-fitness-mindset": { alt: "A man lacing his training shoes on the porch steps at dawn" },
  "dt-strategy-scaling": { alt: "A man catching a barbell hang power clean" },
  "dumbbells-vs-barbell-first": { alt: "A woman kneeling between a pair of dumbbells and a barbell" },
  "emom-skill-work": { alt: "A woman practicing a swing on gymnastics rings" },
  "finding-balance-in-life": { alt: "A father laughing with his daughter in the backyard, a kettlebell on the grass" },
  "first-pull-up-progression": { alt: "A man in a dead hang from a ceiling-mounted pull-up bar in a basement gym, the first step toward a pull-up", file: "first-pull-up-progression-2" },
  "fran-strategy-scaling": { alt: "A woman at the bottom of a barbell thruster" },
  "garage-gym-all-seasons": { alt: "A man rowing in his garage gym with snow falling outside" },
  "glp1-fitness-guide": { alt: "A healthy plate of salmon, quinoa and vegetables next to a water bottle" },
  "helen-grace-karen": { alt: "A man locking out a clean and jerk" },
  "hero-wod-guide": { alt: "Sailors and families gathered at a memorial for a Hero WOD's namesake before a run", credit: "U.S. Navy photo" },
  "hotel-room-workouts": { alt: "A woman doing air squats in a hotel room" },
  "how-to-scale-wods": { alt: "A young woman and an older man doing the same front squat at different loads" },
  "kettlebell-only-wods": { alt: "A woman swinging a kettlebell on an apartment balcony" },
  "learning-double-unders": { alt: "A man jumping rope on a driveway" },
  "morning-vs-evening-training": { alt: "A woman rowing on an indoor rower in her garage gym at dawn, with the garage door open to a quiet street" },
  "murph-history-strategy-scaling": { alt: "Sailors man the rails of the destroyer USS Michael Murphy at its commissioning", credit: "U.S. Navy photo" },
  "named-benchmark-wods-guide": { alt: "Chalked hands gripping a barbell" },
  "programming-a-lighter-week": { alt: "A woman pedaling easily on an air bike" },
  "rest-days-garage-athlete": { alt: "A man foam rolling on the floor of his garage gym" },
  "rogue-vs-titan-home-gym": { alt: "Two power racks side by side in a garage gym" },
  "rower-bike-or-ski": { alt: "A man riding an air bike hard in his garage gym with the door open to daylight" },
  "rx-vs-scaled-choosing-weights": { alt: "A hand choosing a bumper plate from a rack" },
  "sleep-and-athletic-performance": { alt: "A woman sleeping peacefully in early-morning light" },
  "small-space-gym-setup": { alt: "A spare bedroom set up as a tidy compact home gym" },
  "staying-connected-fitness": { alt: "A mom doing push-ups on the living room rug while her toddler stacks blocks", file: "staying-connected-fitness-2" },
  "staying-motivated-solo-training": { alt: "A woman taking a breath between sets alone in her garage gym at night" },
  "strength-conditioning-balance": { alt: "A woman rowing in her garage gym with an empty barbell racked behind her" },
  "test-retest-benchmark-progress": { alt: "A man smiling on a plyo box after finishing a benchmark workout" },
  "training-through-holidays": { alt: "A man doing a push-up on a mat in a guest bedroom, a travel bag on the floor and snow outside the window" },
  "training-with-family": { alt: "A father and teenage daughter doing kettlebell deadlifts together" },
  "wall-ball-technique": { alt: "A woman catching a wall ball overhead" },
  "weekly-training-program-home": { alt: "A woman doing dumbbell walking lunges down a driveway at dawn" },
  "why-short-wods-work": { alt: "A man at the top of a burpee jump on his driveway, garage gym open behind him", file: "why-short-wods-work-2" },
  "why-stretching-matters": { alt: "A woman doing a seated hamstring stretch in her living room" },
  "wod-formats-explained": { alt: "A class of athletes doing burpees together" },
};

export function postImage(slug: string): (BlogImage & { src: string }) | null {
  const img = IMAGES[slug];
  return img ? { ...img, src: `/images/blog/${img.file ?? slug}.jpg` } : null;
}
