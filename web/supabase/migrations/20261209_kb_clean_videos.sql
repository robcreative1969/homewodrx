-- KB Clean and KB Clean & Press showed a Rogue barbell squat clean (Rob, Dec 9 2026).
-- Short kettlebell demos instead. Rob pastes this into the Supabase SQL editor himself.
-- Safe to run twice.

update movements set youtube_url = 'https://www.youtube.com/watch?v=Nx7-fvkY5QY', updated_at = now() where slug = 'kb-clean';        -- USA Iron: single, then double KB cleans (1:54)
update movements set youtube_url = 'https://www.youtube.com/watch?v=fGKMchSmj7c', updated_at = now() where slug = 'kb-clean-press';  -- Kettlebell Athletes: clean & press (0:34)

-- Check: both rows with their new links.
select slug, name, youtube_url from movements where slug in ('kb-clean', 'kb-clean-press');
