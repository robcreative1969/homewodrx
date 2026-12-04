-- HomeWODRx: demo videos for 6 workouts that had none (each checked: plays, can be embedded, matches the workout).
-- Only fills empty slots; never overwrites an existing video.
update benchmark_workouts b set youtube_url = v.url, updated_at = now()
from (values
  ('open-16-1',           'https://www.youtube.com/watch?v=HtKb8Juxw9w'),
  ('gale-force',          'https://www.youtube.com/watch?v=ZlcUi9t0vEs'),
  ('operation-red-wings', 'https://www.youtube.com/watch?v=3cG6zQD_Hn4'),
  ('tiff',                'https://www.youtube.com/watch?v=2OYFtQFfWpY'),
  ('pikey',               'https://www.youtube.com/watch?v=WhBq3ulBBYA'),
  ('peyton',              'https://www.youtube.com/watch?v=eAWSbJYdLzg')
) as v(slug, url)
where b.slug = v.slug and (b.youtube_url is null or b.youtube_url = '');

select count(*) filter (where youtube_url is null or youtube_url = '') as still_without_video, count(*) as total from benchmark_workouts;
