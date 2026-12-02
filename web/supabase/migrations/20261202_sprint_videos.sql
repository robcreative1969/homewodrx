-- Demo videos for the two new sprint movements (Rob approved Claude's picks, Dec 2 2026):
-- Hill Sprints: Pete Magill, "Hill Sprints" (1:31). Treadmill Sprint Intervals: The Body
-- Mechanic, "Treadmill Running Technique" (1:31). Both allow embedding. Safe to run twice.

update movements set youtube_url = 'https://www.youtube.com/watch?v=WEtdoJmBNLI' where slug = 'hill-sprints';
update movements set youtube_url = 'https://www.youtube.com/watch?v=56hogeADi5U' where slug = 'treadmill-sprint-intervals';
