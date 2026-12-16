# Visual answers

## Format and delivery

Default to concise English for both chat and HTML/artifacts, unless the player
explicitly requests another language or more detail. For lists, lead directly
with compact cards or rows: linked name, image, slot, value and any activation
condition. Omit repeated introductions, source labels and unrelated item stats.
Put secondary variants and full tier tables in optional collapsed details when
useful. Preserve conditions and distinctions needed to interpret the values.

The player prefers long answers as HTML or a native artifact supported by the
current harness. Use this for substantial lists, guides, build audits and
comparisons. A brief factual answer can stay in chat.

Use the structure and styling in [assets/long-answer.html](assets/long-answer.html).
If native artifact creation and display are available, adapt this template to the
supported artifact format. Otherwise write a complete UTF-8 `.html` file in the
workspace and return a clickable absolute file link with a short introduction.
Do not present a raw HTML code block as the finished answer or claim a native
artifact was created when only a local file exists. Do not publish a site merely
to display an answer.

## PoE semantic colours

Use the same PoE colour associations in native harness artifacts and local HTML.
The template's `--poe-*` CSS tokens and `.poe-*` classes are the reusable palette;
adapt them to the harness's styling API when it does not support CSS. This governs
the content we generate, not the host application's interface or theme settings.

| Meaning (English / French) | Token and class suffix | Colour family |
| --- | --- | --- |
| Strength / Force | `strength` | Red |
| Dexterity / Dextérité | `dexterity` | Green |
| Intelligence / Intelligence | `intelligence` | Blue |
| Fire / Feu | `fire` | Red-orange |
| Cold / Froid | `cold` | Ice blue |
| Lightning / Foudre | `lightning` | Yellow / gold |
| Chaos / Chaos | `chaos` | Purple |
| Physical / Physique | `physical` | White / light grey on dark backgrounds |

These are readable presentation shades, not a claim that every PoE interface uses
identical hex values. Damage-type colour families can be checked against
[PoE2DB's styles](https://cdn.poe2db.tw/css/stdtheme.97b686cd6c4c5e89.css).
Keep the associations when adapting a theme; use the darker print/light palette
on white backgrounds. Retain the written label so colour is never the only cue.

Apply colour to the attribute/type label and its associated value, including
requirements, modifiers, resistance values, comparison tables and chart legends.
For example: `<span class="poe-strength">+30 Strength</span>` or
`<span class="poe-cold">75% Cold Resistance</span>`. A typed link can carry the
class itself; a link inside a typed span must inherit its colour. In mixed lines,
wrap each typed fragment separately. Keep generic “all Attributes”, “Elemental”
and all-element resistance values neutral; split out fire/cold/lightning only
when the data does. Do not recolour entire cards, unrelated prose, or a skill's
name merely because it contains “Fire”; gem/unique name styling is independent
of damage-type styling. Apply these semantics during authoring, not by global
text replacement that could corrupt names, source quotations, URLs or markup.

Before delivery, check that semantic spans/links override generic effect, muted
and link colours, and that charts use the same mapping as their labels.

## Skills, gems and uniques

For every distinct game skill/gem or unique item discussed, provide:

- The exact name as a hyperlink to its own verified `https://poe2db.tw/` page.
- Its matching item art or gem icon, preferably from that page's image link.
- The relevant effect, numeric range and essential conditions, in English by
  default. Preserve exact game names for database and trade searches.

This also applies to short chat answers: pair a Markdown image with the linked
name. In an artifact, use an entity card with a linked image and linked name.
When the same entity appears again, link back to its card or repeat its database
link; its image only needs to appear once. Here, “skill” means a PoE2 game
competence or gem, not an assistant SKILL.md instruction file.

Open the exact database page and use the image URL actually supplied by that
page. Do not guess CDN paths or substitute artwork from PoE1 or a similarly named
entity. Use remote images only where the current environment permits their
display; never download them to circumvent display restrictions. If an image
cannot be verified or displayed, retain the exact database hyperlink and label
the image unavailable. Do not use unrelated art to fill the gap.

## Template use

Replace every `{{...}}` field with verified content and duplicate the entity card
for each distinct skill/gem or unique. Remove unused sections. For ordinary
modifiers without artwork, use a compact table linked to the exact database
modifier/base page. Distinguish item effects from socketed augments and conditional
effects. Add further sections only when the question needs them.

Let the cards or comparison carry the answer. Add a short introduction or context
note only when it helps interpret the result. Show patch/league and verification
date when material; do not fabricate version context. Linked names serve as
citations for their item effects; cite additional claims beside the relevant text.
Add navigation anchors only when the page is long enough to need them. Preserve
the template's responsive layout, readable contrast and descriptive image alt text.

Escape all inserted text and attribute values. Use verified HTTPS URLs for
sources and images. Keep the output static unless the requested answer benefits
from interaction. Before delivery, check for remaining template fields, broken
local references, missing entity links/images and layout overflow. If a browser
or artifact preview is available, inspect the rendered result as well.
