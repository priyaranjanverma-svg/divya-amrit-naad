#!/usr/bin/env python3
"""Refresh videos.json from the channel's public YouTube RSS feed (no API key needed).

Usage: python3 scripts/update_videos.py [output.json]
"""
import json
import os
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

CHANNEL_ID = "UCOfWHZJQTQFaizkEXAgwxYA"
FEED_URL = os.environ.get(
    "FEED_URL", f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
)
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
KEEP = 12


def fetch_feed():
    req = urllib.request.Request(FEED_URL, headers={"User-Agent": "Mozilla/5.0 (site-updater)"})
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return resp.read()
    except urllib.error.HTTPError as err:
        # A brand-new channel with no uploads can answer 404. Treat that as "no videos yet".
        if err.code == 404:
            return None
        raise


def parse(data):
    if not data:
        return []
    root = ET.fromstring(data)
    videos = []
    for entry in root.findall("a:entry", NS):
        vid = entry.findtext("yt:videoId", namespaces=NS)
        title = entry.findtext("a:title", namespaces=NS)
        published = entry.findtext("a:published", namespaces=NS)
        if vid and title:
            videos.append({"id": vid, "title": title.strip(), "published": published})
    videos.sort(key=lambda v: v["published"] or "", reverse=True)
    return videos[:KEEP]


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "videos.json"
    videos = parse(fetch_feed())
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(videos, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    print(f"Wrote {len(videos)} video(s) to {out}")


if __name__ == "__main__":
    main()
