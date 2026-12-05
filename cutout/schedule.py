"""Pick the story the scheduled workflow should publish now, if any.

queue.json lists the stories the channel owner has approved, in posting order.
A story counts as posted once a release named afterlight-<id>-<run> exists, so
nothing has to be written back to the repository.

    gh api 'repos/OWNER/REPO/releases?per_page=100' | python cutout/schedule.py
"""
import datetime as dt
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
TAG = re.compile(r"^afterlight-([a-z0-9_-]+)-\d+$")


def pick(queue, releases, now):
    """Return (story id or None, reason)."""
    posted = {}
    for rel in releases:
        match = TAG.match(rel.get("tag_name", ""))
        if match and not rel.get("draft"):
            when = dt.datetime.fromisoformat(rel["published_at"].replace("Z", "+00:00"))
            posted[match.group(1)] = max(when, posted.get(match.group(1), when))
    waiting = [s for s in queue.get("approved", []) if s not in posted]
    if not waiting:
        return None, "nothing approved is waiting to be posted"
    if posted:
        age = now - max(posted.values())
        # six hours of slack: the daily timer and the render never take exactly as long
        needed = dt.timedelta(days=queue.get("every_days", 2), hours=-6)
        if age < needed:
            return None, f"last post was {age.total_seconds() / 3600:.0f} hours ago; {waiting[0]} waits"
    story = waiting[0]
    for path in (f"story/{story}.json", f"audio/{story}/timing.json"):
        if not os.path.exists(os.path.join(HERE, path)):
            raise SystemExit(f"approved story {story!r} is missing cutout/{path}")
    return story, f"posting {story}; {len(waiting) - 1} more approved after it"


if __name__ == "__main__":
    with open(os.path.join(HERE, "queue.json")) as f:
        queue = json.load(f)
    story, reason = pick(queue, json.load(sys.stdin), dt.datetime.now(dt.timezone.utc))
    print(reason, file=sys.stderr)
    print(story or "")
