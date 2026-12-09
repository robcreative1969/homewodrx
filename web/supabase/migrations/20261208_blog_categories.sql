-- Blog categories (Rob, Dec 8 2026): eight become five. Programming joins Training;
-- Mobility and Health & Performance join Recovery (now "Recovery & Mobility"); "WOD Guide"
-- becomes "WOD Guides". Article addresses don't change. The site already shows the new
-- categories without this; it keeps the saved posts tidy. Rob pastes this into the Supabase
-- SQL editor himself. Safe to run twice.

update blog_posts set category = 'training', category_label = 'Training' where category = 'programming';
update blog_posts set category = 'recovery', category_label = 'Recovery & Mobility' where category in ('mobility', 'health', 'recovery');
update blog_posts set category_label = 'WOD Guides' where category = 'wod-guides';
update blog_posts set category_label = 'Training' where category = 'training';
update blog_posts set category_label = 'Equipment' where category = 'equipment';
update blog_posts set category_label = 'Mindset' where category = 'mindset';

-- Check: every saved post is in one of the five.
select category, category_label, count(*) from blog_posts group by 1, 2 order by 1;
