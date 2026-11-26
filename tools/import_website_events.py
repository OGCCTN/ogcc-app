"""Copy upcoming events from the church website into the app.

GitHub runs this every morning (see .github/workflows/website-events.yml).
It writes content/events-website.json, which the app shows alongside the
events you add yourself in content/events.json. You never need to edit
the website file by hand; it is replaced on every run.

Where it looks, in order:
  1. A calendar feed (.ics) link: either ICS_URL below, or a "Subscribe"
     link on the website's events page.
  2. Event details the website publishes for search engines (JSON-LD),
     on the events page and on each event's own page.

Standard library only, so it runs on GitHub with no setup.
"""
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone

try:
    from zoneinfo import ZoneInfo
    LOCAL_TZ = ZoneInfo("America/New_York")
except Exception:  # pragma: no cover - zoneinfo missing
    LOCAL_TZ = timezone(timedelta(hours=-5))

EVENTS_PAGE = os.environ.get("EVENTS_PAGE", "https://www.ogcctn.church/upcoming-events")
# Every event page the website has, even ones the Upcoming Events page doesn't list.
EVENT_SITEMAP = os.environ.get("EVENT_SITEMAP", "https://www.ogcctn.church/event/sitemap.xml")
ICS_URL = os.environ.get("ICS_URL", "").strip()
OUT_FILE = os.environ.get("OUT_FILE", "content/events-website.json")
MAX_EVENT_PAGES = 40
UA = "Mozilla/5.0 (compatible; church-app-events/1.0)"


# --------------------------------------------------------------- fetching
def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=30) as r:
        raw = r.read()
        charset = r.headers.get_content_charset() or "utf-8"
    return raw.decode(charset, errors="replace")


# ----------------------------------------------------------------- helpers
def fmt_time(dt):
    return dt.strftime("%I:%M %p").lstrip("0")


def clean_text(s, limit=600):
    s = html.unescape(re.sub(r"<[^>]+>", " ", str(s or "")))
    s = re.sub(r"\s+", " ", s).strip()
    return s if len(s) <= limit else s[: limit - 1].rsplit(" ", 1)[0] + "…"


def to_local(dt):
    if dt.tzinfo is None:
        return dt
    return dt.astimezone(LOCAL_TZ)


def make_event(title, start, end=None, all_day=False, location="", description="", link="", image=""):
    """start/end are datetimes (or dates when all_day)."""
    if not title or not start:
        return None
    link = link if str(link).startswith("https://") else ""
    ev = {"title": clean_text(title, 120), "date": "", "time": "", "endTime": "", "location": clean_text(location, 160),
          "description": clean_text(description), "image": image if str(image).startswith("https://") else "",
          "link": link, "linkText": "Details" if link else "", "source": "website"}
    if all_day:
        sd = start if isinstance(start, date) and not isinstance(start, datetime) else start.date()
        ev["date"] = sd.isoformat()
        if end:
            ed = end if isinstance(end, date) and not isinstance(end, datetime) else end.date()
            ed = ed - timedelta(days=1)  # all-day ends are exclusive
            if ed > sd:
                ev["endDate"] = ed.isoformat()
    else:
        s = to_local(start)
        ev["date"] = s.date().isoformat()
        ev["time"] = fmt_time(s)
        if end:
            e = to_local(end)
            if e.date() > s.date():
                ev["endDate"] = e.date().isoformat()
            ev["endTime"] = fmt_time(e)
    return ev


# --------------------------------------------------------------- ICS feeds
def parse_ics_dt(value, params):
    value = value.strip()
    if "VALUE=DATE" in params.upper() and len(value) == 8:
        return datetime.strptime(value, "%Y%m%d").date(), True
    if len(value) == 8:
        return datetime.strptime(value, "%Y%m%d").date(), True
    if value.endswith("Z"):
        return datetime.strptime(value, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc), False
    dt = datetime.strptime(value[:15], "%Y%m%dT%H%M%S")
    m = re.search(r"TZID=([^;:]+)", params)
    if m:
        try:
            dt = dt.replace(tzinfo=ZoneInfo(m.group(1)))
        except Exception:
            dt = dt.replace(tzinfo=LOCAL_TZ)
    return dt, False


def ics_unescape(s):
    return s.replace("\\n", "\n").replace("\\N", "\n").replace("\\,", ",").replace("\\;", ";").replace("\\\\", "\\")


def parse_ics(text):
    text = re.sub(r"\r?\n[ \t]", "", text)  # unfold long lines
    events = []
    for block in re.findall(r"BEGIN:VEVENT(.*?)END:VEVENT", text, re.S):
        props = {}
        for line in block.strip().splitlines():
            if ":" not in line:
                continue
            key, value = line.split(":", 1)
            name, _, params = key.partition(";")
            props.setdefault(name.upper(), (params, value))
        if "DTSTART" not in props or "SUMMARY" not in props:
            continue
        if props.get("STATUS", ("", ""))[1].strip().upper() == "CANCELLED":
            continue
        try:
            start, all_day = parse_ics_dt(props["DTSTART"][1], props["DTSTART"][0])
            end = parse_ics_dt(props["DTEND"][1], props["DTEND"][0])[0] if "DTEND" in props else None
        except ValueError:
            continue
        ev = make_event(
            ics_unescape(props["SUMMARY"][1]), start, end, all_day,
            location=ics_unescape(props.get("LOCATION", ("", ""))[1]),
            description=ics_unescape(props.get("DESCRIPTION", ("", ""))[1]),
            link=props.get("URL", ("", ""))[1].strip(),
        )
        if ev:
            events.append(ev)
    return events


# ------------------------------------------------------------- JSON-LD data
def iter_jsonld(page):
    for block in re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', page, re.S | re.I):
        try:
            data = json.loads(html.unescape(block.strip()))
        except ValueError:
            continue
        stack = [data]
        while stack:
            node = stack.pop()
            if isinstance(node, list):
                stack.extend(node)
            elif isinstance(node, dict):
                types = node.get("@type", "")
                types = types if isinstance(types, list) else [types]
                if any(str(t).endswith("Event") for t in types):
                    yield node
                for k in ("@graph", "itemListElement", "item", "subEvent", "event", "events"):
                    if k in node:
                        stack.append(node[k])


def parse_iso(s):
    s = str(s or "").strip()
    if not s:
        return None, False
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", s):
        return date.fromisoformat(s), True
    try:
        dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
    except ValueError:
        return None, False
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=LOCAL_TZ)
    return dt, False


def event_from_jsonld(node, page_url):
    start, all_day = parse_iso(node.get("startDate"))
    end, _ = parse_iso(node.get("endDate"))
    if end is not None and all_day and isinstance(end, date) and not isinstance(end, datetime):
        end = end + timedelta(days=1)  # JSON-LD all-day end dates are inclusive
    loc = node.get("location") or ""
    if isinstance(loc, list):
        loc = loc[0] if loc else ""
    if isinstance(loc, dict):
        addr = loc.get("address")
        loc = loc.get("name") or (addr.get("streetAddress", "") if isinstance(addr, dict) else (addr or ""))
    image = node.get("image") or ""
    if isinstance(image, list):
        image = image[0] if image else ""
    if isinstance(image, dict):
        image = image.get("url", "")
    url = node.get("url") or page_url
    return make_event(node.get("name"), start, end, all_day, location=loc or "",
                      description=node.get("description", ""), link=url, image=image)


# --------------------------------------------------------------------- main
def find_ics_link(page, base):
    for href in re.findall(r'href="([^"]+)"', page):
        h = html.unescape(href)
        if re.search(r"\.ics(\?|$)|webcal:|/ical|icalendar", h, re.I):
            h = re.sub(r"^webcal:", "https:", h)
            return urllib.parse.urljoin(base, h)
    return ""


def event_page_links(page, base):
    host = urllib.parse.urlparse(base).netloc
    links = []
    for href in re.findall(r'href="([^"#]+)"', page):
        u = urllib.parse.urljoin(base, html.unescape(href))
        p = urllib.parse.urlparse(u)
        if p.netloc == host and re.search(r"/events?/[^/]+", p.path) and u.rstrip("/") != base.rstrip("/"):
            if u not in links:
                links.append(u)
    return links[:MAX_EVENT_PAGES]


def collect():
    events, notes = [], []
    page = ""
    try:
        page = fetch(EVENTS_PAGE)
    except Exception as e:  # keep going if an ICS feed is configured
        notes.append("Couldn't open %s (%s)" % (EVENTS_PAGE, e))

    ics = ICS_URL or (find_ics_link(page, EVENTS_PAGE) if page else "")
    if ics:
        try:
            events = parse_ics(fetch(ics))
            notes.append("Read %d events from the calendar feed %s" % (len(events), ics))
        except Exception as e:
            notes.append("Couldn't read the calendar feed %s (%s)" % (ics, e))

    sitemap_urls = []
    if not events and EVENT_SITEMAP:
        try:
            sitemap_urls = [html.unescape(u).strip() for u in re.findall(r"<loc>(.*?)</loc>", fetch(EVENT_SITEMAP), re.S)]
            notes.append("Found %d event pages in %s" % (len(sitemap_urls), EVENT_SITEMAP))
        except Exception as e:
            notes.append("Couldn't read %s (%s)" % (EVENT_SITEMAP, e))

    if not events and (page or sitemap_urls):
        for node in iter_jsonld(page):
            ev = event_from_jsonld(node, EVENTS_PAGE)
            if ev:
                events.append(ev)
        urls = event_page_links(page, EVENTS_PAGE) if page else []
        urls += [u for u in sitemap_urls if u not in urls and u.startswith("https://")]
        for url in urls[:MAX_EVENT_PAGES]:
            try:
                sub = fetch(url)
            except Exception:
                continue
            for node in iter_jsonld(sub):
                ev = event_from_jsonld(node, url)
                if ev:
                    events.append(ev)
        notes.append("Read %d events from the website's event details" % len(events))
    return events, notes, bool(page or ics or sitemap_urls)


def main():
    events, notes, reached = collect()
    for n in notes:
        print(n)
    if not reached:
        print("The website couldn't be reached, so the existing file was left alone.")
        return 0

    today = datetime.now(LOCAL_TZ).date().isoformat()
    unique = {}
    for ev in events:
        if (ev.get("endDate") or ev["date"]) < today:
            continue  # already over
        unique[(ev["date"], ev["title"].lower())] = ev
    out = sorted(unique.values(), key=lambda e: (e["date"], e.get("time", "")))

    text = json.dumps(out, indent=2, ensure_ascii=False) + "\n"
    old = ""
    if os.path.exists(OUT_FILE):
        with open(OUT_FILE, encoding="utf-8") as f:
            old = f.read()
    if text == old:
        print("No changes. %d upcoming website events." % len(out))
        return 0
    os.makedirs(os.path.dirname(OUT_FILE) or ".", exist_ok=True)
    with open(OUT_FILE, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print("Saved %d upcoming website events to %s" % (len(out), OUT_FILE))
    return 0


if __name__ == "__main__":
    sys.exit(main())
