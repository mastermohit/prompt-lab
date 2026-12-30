"""Step 2: turn the extracted articles into public/exact-date/<year>.json.
Usage: build_data.py DUMP_DIR CHARTS_PARQUET OUT_DIR
"""
import calendar
import csv
import glob
import json
import os
import re
import sys
from collections import defaultdict

import duckdb

MONTHS = {m: i for i, m in enumerate(calendar.month_name) if m}
M = "|".join(MONTHS)
COUNTRIES = (
    "India|United States|United Kingdom|Canada|Australia|Ireland|New Zealand|Pakistan|South Africa|"
    "Germany|France|Japan|Singapore|Italy|Spain|Philippines|Bangladesh|Sri Lanka|Nepal|Malaysia"
)
DASH = r"\s*[–—:-]\s*"

# Entries matching this are kept but flagged, so a gift never shows them by default.
SOMBRE = re.compile(
    r"\b(kill\w*|die[sd]?|dying|dead\w*|death\w*|fatal\w*|murder\w*|slain|slaughter\w*|assassin\w*|execut(?:ed|es|ion|ions)|"
    r"hang(?:ed|ing)|lynch\w*|suicide\w*|massacre\w*|genocide|holocaust|concentration camp|gas chamber\w*|"
    r"bomb\w*|explo(?:de|des|ded|sion|sions)|crash\w*|collision|derail\w*|collaps\w*|capsiz\w*|sank|sinks?|sinking|sunk|"
    r"shipwreck\w*|torpedo\w*|wreck\w*|drown\w*|earthquake\w*|tsunami|hurricane|cyclone|typhoon|tornado\w*|flood\w*|famine|"
    r"epidemic|pandemic|plague|virus|covid\w*|cancer|aids|terror\w*|hijack\w*|hostage\w*|kidnap\w*|abduct\w*|"
    r"shot|shoot\w*|gunm[ae]n|stab\w*|rape\w*|rapist|assault\w*|molest\w*|tortur\w*|abus\w*|sex\w*|"
    r"war|wars|warfare|invasion|invad\w*|troops|soldiers?|army|military|militant\w*|guerrilla\w*|insurgen\w*|rebel\w*|"
    r"battle\w*|offensive|attack\w*|airstrike\w*|missile\w*|nuclear|surrender\w*|captur\w*|casualt\w*|wounded|injur\w*|"
    r"riot\w*|coup|martial law|violence|violent\w*|clash\w*|unrest|arrest\w*|convict\w*|sentenc\w*|prison\w*|jail\w*|"
    r"guilty|indict\w*|trial|charged|accus\w*|scandal\w*|fraud|corrupt\w*|impeach\w*|resign\w*|bankrupt\w*|slave\w*|"
    r"apartheid|nazi\w*|gestapo|hitler|luftwaffe|wehrmacht|u-boat\w*|ku klux|racis\w*|segregat\w*|abortion\w*|"
    r"disaster\w*|accident\w*|burn(?:ed|t|ing)|fire|wildfire\w*|victims?|funeral|buried|disappear\w*|missing|starv\w*|"
    r"deport\w*|refugee\w*|drug\w*|cocaine|heroin|serial|gangster|mobster|mafia|criminal\w*|spy|spies|espionage|refus\w*|"
    r"strike\w*|porn\w*|divorc\w*|adulter\w*|adult film|onlyfans|suspect\w*|crisis|crises|poison\w*|loot\w*|robber\w*|robbed|stolen|persecut\w*|exile\w*|ultimatum|uprising|revolt)\b",
    re.I,
)
STOP_SECTIONS = re.compile(
    r"^((Notable |Significant )?Deaths.*|See also|References|External links|Notes|Bibliography|Further reading|"
    r"Nobel Prizes?|Sources|Holidays and observances|Awards|Ongoing.*|Predicted.*|Scheduled.*|Upcoming.*)$",
    re.I,
)
OBITUARY = re.compile(r"^[^.]{4,60}?, \d{2,3}, |\(b\. \d{4}")
# Lists of programmes and prototypes have no verb; a real event does.
VERB = re.compile(
    r"(?<![\w'’-])(?:[a-z]{2,}(?:ed|[^s'’]s)|is|are|was|were|has|had|won|win|beat|set|became|become|began|begin|took|take|made|"
    r"held|gave|left|ran|sold|met|led|built|broke|wrote|sang|flew|opens?|marry|came|went|put|cut|hit|lost|found|saw|got)(?![\w'’-])"
)
ABBREVIATION = re.compile(r"(?:\b(?:[A-Z]|Mr|Mrs|Ms|Dr|St|Jr|Sr|Gen|Lt|Col|Sgt|Capt|Rev|Gov|Sen|Rep|No|vs|Mt|Ft|Prof|Inc|Co|Corp|U\.S|a\.m|p\.m))\.$")


def clean(text):
    text = re.sub(r"\(\s*[,;]*\s*\)|\[\d+\]", "", text)
    text = re.sub(r"\s+([,.;:])", r"\1", text)
    return re.sub(r"\s+", " ", text).strip()


def shorten(text, limit=230):
    """Keeps whole sentences up to the limit; returns None if even the first is too long."""
    sentences, start = [], 0
    for match in re.finditer(r"[.!?][\"”']?(?=\s+[\"“A-Z0-9]|$)", text):
        if ABBREVIATION.search(text[start : match.end()]):
            continue
        sentences.append(text[start : match.end()].strip())
        start = match.end()
    rest = text[start:].strip()
    if rest:
        sentences.append(rest)
    if not sentences or len(sentences[0]) > limit:
        return None
    out = sentences[0]
    for sentence in sentences[1:]:
        if len(out) >= 90 or len(out) + len(sentence) + 1 > limit:
            break
        out += " " + sentence
    return out


def entry(raw):
    full = clean(raw)
    if OBITUARY.search(full):
        return None
    text = shorten(full)
    if not text or not VERB.search(text) or len(text) < 25 or text.endswith((":", ",", "–")) or not re.match(r"[\"“'‘A-Z0-9£$₹]", text):
        return None
    if text[-1] not in ".!?\"”'":
        text += "."
    # Judge the whole paragraph: the grim part is often in a sentence that was cut.
    return {"t": text, "s": 1} if SOMBRE.search(full) else {"t": text}


def person(raw):
    text = clean(re.sub(r"\((?:[^()]|\([^()]*\))*\)", "", raw)).strip(" .;")
    text = re.sub(r",? in [A-Z][^,;]*(?:, [A-Z][^,;]*)*$", "", text).rstrip(" ,;")  # birthplace
    match = re.match(r"([^,]{4,45}), (.{4,130})$", text)
    if not match or not re.match(r"[A-ZÀ-ÞŌŚŠŽ]", text):
        return None
    if re.search(r"\b(born|died|as)\b", match[1]):
        return None
    return {"t": text, "s": 1} if SOMBRE.search(raw) else {"t": text}


def words(text):
    return set(re.findall(r"[^\W\d_]{4,}", text.lower()))


def add(bucket, key, item):
    """Skips an entry that an earlier, better source already covers."""
    if not item:
        return
    new = words(item["t"])
    for other in bucket[key]:
        old = words(other["t"])
        if len(new & old) >= 0.5 * max(1, min(len(new), len(old))):
            return
    bucket[key].append(item)


def add_person(bucket, key, item):
    if item:
        name = item["t"].split(",")[0]
        if all(other["t"].split(",")[0] != name for other in bucket[key]):
            bucket[key].append(item)


def parse_day(title, text, out):
    """Day-of-year articles: "1990 – text" under Events and Births."""
    name, day = title.split()
    key, section, year = f"{MONTHS[name]:02d}-{int(day):02d}", None, None
    for line in text.split("\n"):
        line = line.strip()
        if line in ("Events", "Births"):
            section, year = line, None
        elif STOP_SECTIONS.match(line):
            section = None
        elif match := re.match(r"(\d{3,4})(?:\s*[–—-]\s*(.*))?$", line):
            year, line = int(match[1]), match[2]
        elif not line or re.match(r"(Pre-)?\d{4}\s*[–—-]", line):
            year = None
        if not section or not line or year is None or not 1900 <= year <= 2023:
            continue
        if section == "Births":
            add_person(out[year]["born"], key, person(line))
        else:
            add(out[year]["world"], key, entry(line))


def valid(year, month, day):
    return 1 <= day <= calendar.monthrange(year, month)[1]


def parse_month(title, text, out):
    name, year = title.split()
    year, month = int(year), MONTHS[name]
    heading = re.compile(rf"^\s*{name} (\d{{1,2}}),? {year} \(\w+\)\s*$")
    key = None
    for line in text.split("\n"):
        line = line.strip()
        if match := heading.match(line):
            day = int(match[1])
            key = f"{month:02d}-{day:02d}" if valid(year, month, day) else None
        elif STOP_SECTIONS.match(line):
            key = None
        elif key and line:
            if match := re.match(r"Born:?\s*(.+)", line):
                for part in re.split(r";\s+", match[1]):
                    add_person(out[year]["born"], key, person(part))
            elif not re.match(r"(Died|Births?|Deaths?)\b", line):
                add(out[year]["world"], key, entry(line))


DATED = re.compile(rf"^(?:(?P<d1>\d{{1,2}}) (?P<m1>{M})|(?P<m2>{M}) (?P<d2>\d{{1,2}}))(?:{DASH}(?P<rest>.*))?$")


def parse_year(year, text, events, born):
    """Handles "12 May – text", "May 12 – text" and a bare date followed by indented lines."""
    section, key = "events", None
    for line in text.split("\n"):
        line = line.strip()
        if re.match(r"^Births$", line):
            section, key = "births", None
            continue
        if STOP_SECTIONS.match(line):
            section, key = "skip", None
            continue
        if re.match(r"^(Events|Incumbents|Sport|Sports|Arts and literature|Film|Music|Television)$", line):
            section, key = "events", None
            continue
        if not line:
            key = None
            continue
        if section == "skip":
            continue
        body = line
        if match := DATED.match(line):
            month, day = MONTHS[match["m1"] or match["m2"]], int(match["d1"] or match["d2"])
            key = f"{month:02d}-{day:02d}" if valid(year, month, day) else None
            body = match["rest"]
            # "12 May – 14 May: ..." is a range, not an exact date.
            if body and re.match(rf"(?:\d{{1,2}}\b(?: (?:{M}))?|(?:{M}) \d{{1,2}})\s*[–—:-]", body):
                key = None
        elif re.match(rf"^(?:\d{{1,2}}\s*[–—-]\s*\d{{1,2}} (?:{M})|(?:{M}) \d|\d{{1,2}} (?:{M})|(?:{M})$)", line):
            key = None  # other range or month heading
        if key and body:
            if section == "births":
                add_person(born, key, person(body))
            else:
                add(events, key, entry(body))


def main(dump, charts, target):
    db = duckdb.connect()
    rows = db.execute(f"select title, text from read_parquet('{dump}/*.parquet')").fetchall()
    out = defaultdict(
        lambda: {"world": defaultdict(list), "born": defaultdict(list), "countries": defaultdict(lambda: defaultdict(list))}
    )

    def rank(title):
        if re.fullmatch(rf"(?:{M}) \d{{1,2}}", title):
            return 0
        if re.fullmatch(rf"(?:{M}) \d{{4}}", title):
            return 1
        if re.fullmatch(r"\d{4}", title):
            return 2
        return 3 if re.search(rf" in (?:the )?(?:{COUNTRIES})$", title) else 4

    # Best sources first: later duplicates of the same event are dropped.
    for title, text in sorted(rows, key=lambda r: (rank(r[0]), r[0])):
        kind = rank(title)
        if kind == 0:
            parse_day(title, text, out)
        elif kind == 1:
            parse_month(title, text, out)
        else:
            year = int(title[:4])
            events = out[year]["world"]
            if kind == 3:
                country = re.sub(r"^\d{4} in (?:the )?", "", title)
                events = out[year]["countries"][country]
            parse_year(year, text, events, out[year]["born"])

    os.makedirs(target, exist_ok=True)
    for old in glob.glob(f"{target}/[0-9]*.json"):
        os.remove(old)
    for year, data in out.items():
        if not 1900 <= year <= 2023:
            continue
        for bucket in (data["world"], *data["countries"].values()):
            for key in bucket:
                bucket[key] = bucket[key][:14]
        for key in data["born"]:
            data["born"][key] = data["born"][key][:10]
        data["countries"] = {k: v for k, v in data["countries"].items() if v}
        with open(f"{target}/{year}.json", "w") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"), sort_keys=True)

    # The source file was split on commas without honouring quotes, so titles such as
    # "Paint It, Black" are spread over several columns. Rejoin and parse them properly.
    songs = []
    for date, _, *cells in db.execute(
        f"select * from read_parquet('{charts}') where rank = '1' order by date"
    ).fetchall():
        song, artist, *_ = next(csv.reader([",".join(c for c in cells if c is not None).split("\n")[0]]))
        song = re.sub(r"\s*\((?:Theme )?From\s*\".*?\"\s*\)$", "", song.strip())
        artist = re.sub(r",\d+,.*$", "", artist)
        songs.append((date, *(t.strip() if t.count('"') % 2 == 0 else t.strip(' "') for t in (song, artist))))
    runs = []
    for date, song, artist in songs:
        if not runs or runs[-1][1:] != [song, artist]:
            runs.append([date, song, artist])
    with open(f"{target}/number-ones.json", "w") as f:
        json.dump({"until": songs[-1][0], "runs": runs}, f, ensure_ascii=False, separators=(",", ":"))

    print(len(rows), "articles;", len(runs), "number ones")
    for decade in range(1900, 2030, 10):
        total = full = happy = born = 0
        for year in range(decade, decade + 10):
            if year not in out:
                continue
            for month in range(1, 13):
                for day in range(1, calendar.monthrange(year, month)[1] + 1):
                    key = f"{month:02d}-{day:02d}"
                    items = out[year]["world"].get(key, [])
                    total += 1
                    full += bool(items)
                    happy += any("s" not in i for i in items)
                    born += bool(out[year]["born"].get(key))
        if total:
            print(decade, f"days with event {full/total:.0%}, gift-safe {happy/total:.0%}, births {born/total:.0%}")


main(*sys.argv[1:4])
