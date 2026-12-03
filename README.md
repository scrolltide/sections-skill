# Scrolltide Sections

**A free Claude skill for page sections that drop into any site without breaking it.**

Ask an AI to add a footer or a pricing table to your site and you usually get something that works
on the page it was made on and nowhere else: its CSS restyles your headings and buttons, your CSS
bleeds into it, a scroll reveal leaves it half faded, and the sign-up form pretends to send. This
skill builds sections the way Scrolltide's shelf of 30+ is built: **a section adds to a page, it
never rearranges it**. Then it proves that by dropping each section into a deliberately hostile
host page.

![Three worked sections from the skill, stacked the way a host page would stack them: a call-to-action band, a pricing section and a footer](docs/demo.png)
<sub>The three worked sections, as the skill's own test renders them.</sub>

## What Claude does with it

1. **Reads your page first:** its stack, fonts, type scale and the colours above and below where the
   section goes.
2. **Writes the section to a drop-in contract:** one prefix on every class, token and keyframe;
   tokens a host can restyle from one rule; scoped resets that win against your global CSS without
   `!important` or cascade layers; fluid container-query layout; scroll entrances that always finish;
   forms that say plainly where data goes.
3. **Adds it as new files plus one line** where it renders. Your global stylesheet, `index.html`,
   Tailwind config and router stay untouched.
4. **Proves it with `sectioncheck`:** a hostile host can't restyle it, it can't restyle the host, and
   it holds at 1440, 768 and 390 wide.

## What's inside

- **A house style** (`house-style.md`), **measured from 31 published Scrolltide sections**.
- **The drop-in contract** (`patterns/scoping.md`), including the trap most section kits fall into:
  a rule inside `@layer` loses to every unlayered rule on the host page, whatever its specificity.
- **Three worked sections**, all tested: a footer with an honest sign-up, a pricing section with
  computed prices and a real billing switch, and a call-to-action band whose words rise as it scrolls in.
- **Patterns** for forms, layout (fluid first; a scaled poster only with a phone layout), motion, and
  what goes in each section type, including the rule our own shelf learned the hard way: check that
  invented brand names don't belong to real companies.
- **One complete library section, free** (`library/drop-a-line.md`): a contact footer with a WebGL
  mesh-gradient panel, byte-identical to the Scrolltide library's copy.
- **`sectioncheck`** (`scripts/sectioncheck.mjs`), a Node + Playwright script. It records every
  computed style inside each section, injects the global CSS real sites ship (element styles, a
  `content-box` reset, a 20px root font size, `--bg`/`--ink`/`--accent` tokens, `.container` and
  `.btn`), and lists exactly which element and property moved. Then it finds every stylesheet rule
  that would restyle the host's own elements.

## Install

**Claude Code**

```
/plugin marketplace add scrolltide/sections-skill
/plugin install sections@scrolltide
```

Added another Scrolltide skill already? Skip the first line: every Scrolltide skill shares one marketplace.

**Claude Code, by hand.** Copy `skills/scrolltide-sections` into `~/.claude/skills/`.

**Claude.ai and the desktop app.** Download
[scrolltide-sections.zip](https://github.com/scrolltide/sections-skill/releases/latest/download/scrolltide-sections.zip),
then Customize → Skills → Upload a skill. Code execution needs to be on.

**For the checks**, once per project:

```
npm i -D playwright && npx playwright install chromium
```

## Try it

- *"Add a footer to my site with a newsletter sign-up and three link columns."*
- *"A pricing section with a monthly/yearly switch for my three plans."*
- *"My footer looks broken on phones. Fix it."*
- *"A contact section that doesn't fight my Tailwind setup."*

## Other free Scrolltide skills

| Skill | For |
|---|---|
| [AI Studio](https://github.com/scrolltide/ai-studio-skill) | Whole scroll-driven websites, from the source of real Scrolltide builds |
| [Components](https://github.com/scrolltide/components-skill) | Interactive components that feel physical |
| [Shaders](https://github.com/scrolltide/shaders-skill) | Animated WebGL backgrounds as single-file React components |
| [UI](https://github.com/scrolltide/ui-skill) | Dashboards and app screens with data that adds up |

## More sections

The patterns and one section are free. Any [Scrolltide plan](https://www.scrolltide.co/sections?utm_source=github&utm_medium=readme&utm_campaign=sections&utm_content=more)
unlocks the full shelf of 30+ sections written to the same drop-in contract, and on the Yearly and
Lifetime plans the [Scrolltide MCP](https://www.scrolltide.co/mcp?utm_source=github&utm_medium=readme&utm_campaign=sections&utm_content=more)
lets Claude search them and add one to your project directly; this skill uses it when it's connected.

## Maintaining

```
npm install
npm test        # rebuilds every pattern from the docs, type-checks, bundles, runs sectioncheck with its hostile host, and proves it catches planted faults
npm run pack    # checks the repo, then writes dist/scrolltide-sections.zip
```

The free section is synced from the Scrolltide library by Scrolltide's own tooling and verified
against `tools/library.lock.json` by `tools/check.mjs`.

## Licence

The skill is MIT. The library section is © Scrolltide: use it for your own and your clients'
websites, but don't redistribute it as a template. Details in [LICENSE](LICENSE).
