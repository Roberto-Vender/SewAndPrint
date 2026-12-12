from pathlib import Path
import json
import re

theme = Path("src/designColors.js").read_text(encoding="utf-8")
colors = {}
for name, value in re.findall(r"'(--design-color-\d+)': '(.*)'[,]?", theme):
    colors[name] = value

pattern = re.compile(r"var\((--design-color-\d+)\)")
for path in sorted(Path("src").glob("*.css")):
    original = path.read_text(encoding="utf-8")
    restored = pattern.sub(lambda match: colors[match.group(1)], original)
    print(json.dumps({"path": path.as_posix(), "content": restored}, ensure_ascii=False))
