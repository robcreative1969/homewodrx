-- Short demo videos (Rob, Dec 8 2026). These replace long classes, coaching talks and
-- wrong-move videos, so the Demo button and the warm-up show the move right away. Also the
-- new Russian KB Swings' video. Run after 20261208_kettlebell_swings.sql.
-- Rob pastes this into the Supabase SQL editor himself. Safe to run twice.

-- Movements
update movements set youtube_url = 'https://www.youtube.com/watch?v=RU88iqRVunk', updated_at = now() where slug = 'russian-kettlebell-swings'; -- How to do a Russian Kettlebell Swing by Wodstar (31s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=k4q6HkT99iA', updated_at = now() where slug = 'kb-push-press'; -- How to do a Kettlebell Push Press (25s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=iaBVSJm78ko', updated_at = now() where slug = 'push-press'; -- The Push Press (62s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=82jNjDS19lg', updated_at = now() where slug = 'double-unders'; -- The Double-Under (47s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=RD_vUnqwqqI', updated_at = now() where slug = 'overhead-squats'; -- The Overhead Squat: CrossFit Foundational Movement (56s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=HRV5YKKaeVw', updated_at = now() where slug = 'pull-ups'; -- The Strict Pull-Up (47s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=qDcniqddTeE', updated_at = now() where slug = 'pistol-squats'; -- The Pistol (59s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=u3zgHI8QnqE', updated_at = now() where slug = 'jump-rope-intervals'; -- How To Jump Rope | The Right Way | Well+Good (163s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=vgn7bSXkgkA', updated_at = now() where slug = 'bulgarian-split-squats'; -- How to do a Bulgarian Split Squat / Proper Setup (30s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=dGYUa6Ekwqs', updated_at = now() where slug = 'banded-push-up'; -- Banded Push-Up (14s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=B0lIgT5PHc8', updated_at = now() where slug = 'ski-erg'; -- SkiErgTechnique | Learn How to Use the SkiErg | Concept2 (96s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=8URA3YSur2M', updated_at = now() where slug = 'elevated-pike-push-ups'; -- PIKE PUSH UP FEET ELEVATED | Technique Demo (26s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=XckEEwa1BPI', updated_at = now() where slug = 'pike-push-ups'; -- How to do a Pike Push-Up (17s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=0wDEO6shVjc', updated_at = now() where slug = 'handstand-push-ups'; -- The Strict Handstand Push-Up (49s)
update movements set youtube_url = 'https://www.youtube.com/watch?v=odcPqBOlJhI', updated_at = now() where slug = 'pseudo-planche-push-ups'; -- Planche Training: Pseudo Planche Done RIGHT! (68s)

-- Stretches
update stretches set youtube_url = 'https://www.youtube.com/watch?v=r7Of03DkVMA', updated_at = now() where slug = 'supine-hamstring-stretch'; -- Supine Hamstring Stretch With Strap (28s)
update stretches set youtube_url = 'https://www.youtube.com/watch?v=X-CUlo4zf0Y', updated_at = now() where slug = 'neck-rolls'; -- Neck Rolls Stretch (18s)
update stretches set youtube_url = 'https://www.youtube.com/watch?v=ayQoxw8sRTk', updated_at = now() where slug = 'downward-dog'; -- How to do a downward dog stretch (23s)
update stretches set youtube_url = 'https://www.youtube.com/watch?v=iEKgyR0PTzo', updated_at = now() where slug = 'seated-spinal-twist'; -- The Seated Spinal Twist | Movement Demo (43s)
update stretches set youtube_url = 'https://www.youtube.com/watch?v=N4figcWjDGI', updated_at = now() where slug = 'reclined-butterfly'; -- How to Do the Reclined Butterfly Pose (37s)
update stretches set youtube_url = 'https://www.youtube.com/watch?v=SkQhKf74nZk', updated_at = now() where slug = 'thread-the-needle'; -- How to Do a Thread the Needle Stretch: A Guide from Physical (73s)
update stretches set youtube_url = 'https://www.youtube.com/watch?v=Rg8L0_ZDick', updated_at = now() where slug = 'happy-baby'; -- How to Do Happy Baby Pose (37s)

-- Check: 22 rows, each with its new link.
select 'movement' as kind, slug, youtube_url from movements where slug in ('russian-kettlebell-swings', 'kb-push-press', 'push-press', 'double-unders', 'overhead-squats', 'pull-ups', 'pistol-squats', 'jump-rope-intervals', 'bulgarian-split-squats', 'banded-push-up', 'ski-erg', 'elevated-pike-push-ups', 'pike-push-ups', 'handstand-push-ups', 'pseudo-planche-push-ups')
union all
select 'stretch', slug, youtube_url from stretches where slug in ('supine-hamstring-stretch', 'neck-rolls', 'downward-dog', 'seated-spinal-twist', 'reclined-butterfly', 'thread-the-needle', 'happy-baby')
order by kind, slug;
