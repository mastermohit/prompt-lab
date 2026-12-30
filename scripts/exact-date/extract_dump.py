"""Step 1: pull month ("May 1990"), year ("1990") and "year in country" articles out of
the Wikimedia dump on Hugging Face. Usage: extract_dump.py SHARD OUT_DIR  (SHARD 0-40)

Each shard is a temporary download of about 400 MB. Run several in parallel, e.g.
  seq 0 40 | xargs -P 4 -I{} python3 scripts/exact-date/extract_dump.py {} /tmp/dump
"""
import os
import subprocess
import sys

import duckdb

MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"
COUNTRIES = (
    "India|United States|United Kingdom|Canada|Australia|Ireland|New Zealand|Pakistan|South Africa|"
    "Germany|France|Japan|Singapore|Italy|Spain|Philippines|Bangladesh|Sri Lanka|Nepal|Malaysia"
)
YEAR = "(19|20)[0-9][0-9]"
TOPICS = (
    "film|music|television|science|sports|spaceflight|video games|literature|aviation|animation|basketball|baseball|"
    "tennis|association football|cricket|rail transport|radio|architecture|art|chess|motorsport|"
    "(American|British|Canadian|Australian|Indian|Irish|Philippine|New Zealand) (television|music|radio|film|sport)"
)
# Month article, year article, day-of-year article, year in country, year in topic.
PATTERN = (
    f"({MONTHS}) {YEAR}|{YEAR}|({MONTHS}) [0-9]{{1,2}}|{YEAR} in (the )?({COUNTRIES})|{YEAR} in ({TOPICS})"
)

shard, out = int(sys.argv[1]), sys.argv[2]
os.makedirs(out, exist_ok=True)
target = f"{out}/{shard:02d}.parquet"
url = (
    "https://huggingface.co/datasets/wikimedia/wikipedia/resolve/main/"
    f"20231101.en/train-{shard:05d}-of-00041.parquet"
)
# Whole-file download: the Hub throttles the many small range requests httpfs would make.
source = f"{out}/{shard:02d}.source"
subprocess.run(["curl", "-sSfL", "--retry", "4", "-o", source, url], check=True)
db = duckdb.connect()
db.execute(
    f"copy (select title, text from read_parquet('{source}') "
    f"where regexp_full_match(title, '{PATTERN}')) to '{target}.part' (format parquet)"
)
os.remove(source)
os.replace(f"{target}.part", target)
print(shard, db.execute(f"select count(*) from '{target}'").fetchone()[0])
