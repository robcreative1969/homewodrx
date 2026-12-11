"""Monthly check that every embedded YouTube video on HomeWODRx still plays (Rob, Dec 10 2026).

Usage: python3 -I scripts/check-videos.py rows.json out.json
  rows.json: a JSON list of {"t": table, "u": youtube_url, "slug": slug} rows, e.g. from
    select 'movements' t, youtube_url u, slug from movements where coalesce(youtube_url,'')<>''
    union all ... benchmark_workouts, machines, stretches, and public workouts (id as slug)
  out.json: written with every video that no longer embeds, and the pages that use it.

YouTube's oEmbed lookup answers 200 for a playable embed, 401 when the owner turned
embedding off, and 404 when the video was removed or made private.
"""
import collections
import concurrent.futures as cf
import json
import re
import sys
import time
import urllib.error
import urllib.request

ID = re.compile(r"(?:youtu\.be/|v=|/embed/|/shorts/)([A-Za-z0-9_-]{11})")


def check(vid):
    url = f"https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v={vid}"
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as r:
                return vid, r.status
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404):
                return vid, e.code
            time.sleep(2)
        except Exception:
            time.sleep(2)
    return vid, "error"


def main(rows_path, out_path):
    uses = collections.defaultdict(list)
    for row in json.load(open(rows_path)):
        m = ID.search(row.get("u") or "")
        if m:
            uses[m.group(1)].append(f"{row['t']}:{row['slug']}")
    with cf.ThreadPoolExecutor(6) as ex:
        status = dict(ex.map(check, uses))
    broken = {v: {"status": s, "used_by": uses[v]} for v, s in status.items() if s != 200}
    json.dump(broken, open(out_path, "w"), indent=1)
    print(f"{len(uses)} videos checked, {len(broken)} not playable")
    for v, b in broken.items():
        print(v, b["status"], ", ".join(b["used_by"]))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
