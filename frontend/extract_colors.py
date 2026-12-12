from pathlib import Path
import json
import re

paths = sorted(Path("src").glob("*.css"))
color_pattern = re.compile(
    r"#[0-9a-fA-F]{3,8}(?![0-9a-fA-F])|rgba?\([^)]*\)|\b(?:transparent|white|black)\b",
    re.IGNORECASE,
)
colors = {}
updated = []

for path in paths:
    original = path.read_text(encoding="utf-8")

    def replace_color(match):
        value = match.group(0)
        if value not in colors:
            colors[value] = f"--design-color-{len(colors)}"
        return f"var({colors[value]})"

    updated.append({"path": path.as_posix(), "content": color_pattern.sub(replace_color, original)})

theme = "export const designColors = Object.freeze({\n"
theme += ",\n".join(f"  '{name}': '{value}'" for value, name in colors.items())
theme += "\n})\n"
updated.append({"path": "src/designColors.js", "content": theme})

for item in updated:
    print(json.dumps(item, ensure_ascii=False))
