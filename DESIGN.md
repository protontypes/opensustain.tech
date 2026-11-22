---
name: Open Sustainable Technology
description: The open-source atlas for climate and sustainability, set as a globe in its frame — a navy frame from earth.png round quiet paper, with the ecosystem ring as the one coloured object.
colors:
  frame: "#10112d"
  frame-raised: "#1b1d45"
  on-frame: "#efe8da"
  on-frame-muted: "#b5ad9c"
  paper: "#f8f4ec"
  paper-alt: "#f1ebdf"
  card: "#fcfaf5"
  ink: "#26231f"
  text-secondary: "#675d4f"
  border: "#dfd6c5"
  atlantic: "#1d6164"
  atlantic-hover: "#15494b"
  sahara: "#b8935a"
  shu: "#a32c10"
  wash-sand: "#efe6d4"
  dark-frame: "#0b0c22"
  dark-ground: "#161830"
  dark-ground-alt: "#1b1e38"
  dark-card: "#20233f"
  dark-ink: "#efe8da"
  dark-text: "#e6dfd0"
  dark-text-secondary: "#b5ad9c"
  dark-border: "#33375c"
  dark-link: "#8cc6c2"
  dark-action: "#6fb3b0"
  dark-chart-primary: "#4f9998"
  dark-shu: "#e8735a"
  cat-atmosphere: "#9dbcc0"
  cat-biosphere: "#99a45f"
  cat-climate-change: "#cf7a62"
  cat-consumption: "#cf9e8e"
  cat-cryosphere: "#ddd8c8"
  cat-emissions: "#ab917c"
  cat-energy-storage: "#b8956a"
  cat-energy-systems: "#d08c55"
  cat-hydrosphere: "#6aa5a5"
  cat-industrial-ecology: "#bdb49c"
  cat-natural-resources: "#b3ae64"
  cat-renewable-energy: "#d6aa52"
  cat-sustainable-development: "#8fa0b8"
typography:
  display:
    fontFamily: "Vollkorn, Georgia, serif"
    fontSize: "clamp(38px, 4.6vw, 60px)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Vollkorn, Georgia, serif"
    fontSize: "clamp(30px, 3.4vw, 40px)"
    fontWeight: 600
    lineHeight: 1.1
  page-title:
    fontFamily: "Vollkorn, Georgia, serif"
    fontSize: "44px"
    fontWeight: 600
    lineHeight: 1.08
  figure:
    fontFamily: "Vollkorn, Georgia, serif"
    fontSize: "clamp(30px, 3.4vw, 42px)"
    fontWeight: 600
    lineHeight: 1.05
    fontFeature: "lnum, tnum"
  title:
    fontFamily: "Vollkorn, Georgia, serif"
    fontSize: "23px"
    fontWeight: 600
    lineHeight: 1.2
  lede:
    fontFamily: "Fira Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Fira Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  button:
    fontFamily: "Fira Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  nav:
    fontFamily: "Fira Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  label:
    fontFamily: "Fira Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  control: "2px"
  surface: "2px"
  dot: "50%"
spacing:
  gutter: "32px"
  gap-sm: "12px"
  gap-md: "16px"
  gap-lg: "24px"
  gap-xl: "48px"
  section: "72px"
  section-compact: "52px"
  container: "1100px"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    border: "1.5px solid {colors.ink}"
    height: "46px"
    padding: "0 20px"
  button-primary:
    backgroundColor: "{colors.atlantic}"
    textColor: "{colors.card}"
  button-contribute:
    backgroundColor: "{colors.shu}"
    textColor: "{colors.card}"
  button-on-frame:
    backgroundColor: "transparent"
    textColor: "{colors.on-frame}"
    border: "1.5px solid {colors.on-frame}"
  panel:
    border-top: "1.5px solid {colors.ink}"
    padding: "28px 0 0"
  link-panel:
    backgroundColor: "{colors.card}"
    border: "1px solid {colors.border}"
    rounded: "{rounded.surface}"
    padding: "24px"
  frame:
    backgroundColor: "{colors.frame}"
    textColor: "{colors.on-frame}"
    border: "1px solid {colors.sahara} at 55%"
---

# Design System: Open Sustainable Technology

## Overview

**Creative North Star: "The globe in its frame"**

The brief came from the maintainers: warm earth colours taken from `earth.png` — a globe set inside a deep navy frame — and the paper, ink and vermilion of EarthPV, without the look of a generated page. The site borrows the picture's construction rather than its ornament. The header and footer are the navy frame on every page; everything between them is the page's own ground, which follows the theme. On the home page the ecosystem ring sits directly under the frame, inside a scale of ticks like the bezel round the picture's globe. The ring is the one coloured object; Sahara (the colour of the picture's land) draws the frame's lines and, pulled toward the ink, the scale round the ring.

Two open-source typefaces carry everything: Vollkorn, a sturdy low-contrast book serif, for titles and figures; Fira Sans, humanist with true tabular figures, for reading, interface, labels and charts. There is no monospace in the interface and nothing is set in capitals.

Dark theme keeps the construction: the frame drops to a deeper navy so it still reads against a navy page, ink turns to paper, Atlantic and Shu lighten, and the category colours are unchanged.

**Key Characteristics:**
- The frame (`#10112d`) for the header, community strip, footer and the contribute band, parted from paper by a Sahara hairline. The home hero is not frame: it follows the theme.
- Paper ground, ink text, titles in Vollkorn, everything else in Fira Sans, sentence case throughout.
- Sections and figures start on a 1.5px ink rule; they are not boxed. Borders are kept for things you press or open.
- Atlantic marks the action, Shu marks the invitation to contribute, Sahara marks the frame; category colours are data only.
- 2px corners on everything square; circles only for category dots and avatars.

## Colors

### Frame
- **Frame** (frame): header, community strip, footer and the contribute band. Text on it is on-frame (15.1:1) or on-frame-muted (8.3:1).
- **Sahara** (sahara): the hairline between frame and paper, the current-page underline in the header, footer column heads, and focus rings on the frame. On the page ground it is mixed 70/30 with the ink (`--hero-line`, 4.2:1 on paper, 8.1:1 on the dark ground) for the ring's scale and centre outline. It is a line colour; it is never body text on paper.

### Actions
- **Atlantic** (atlantic): the primary action (search), links, the one-series chart colour, and the light-theme focus colour. Paper text on it clears 6.8:1; as link text on paper 6.5:1.
- **Shu** (shu): EarthPV's vermilion, used for "Add a project" in the header and the contribute band, and nothing else.

### Neutral
- **Paper / Paper Alt / Card** (paper, paper-alt, card): the page, quiet fills, and the inside of things you open (dialogs, link panels, blog and talk cards, inputs).
- **Ink** (ink) and **Secondary Text** (text-secondary, 5.9:1 on paper): text, rules and outlines.
- **Border** (border): hairlines between rows and around openable things.

### Data
- **Category colours** (cat-*): thirteen earth tones sampled from `earth.png` and grouped by theme — energy in ochres and coppers, life in olives and moss, water and air in teals, ice pale, people and policy in slate. Each is light enough that the fixed ink label on it clears 5:1. They fill ring slices, category dots, share bars and category-coloured chart bars, and are the same in both themes.
- **Sequential ramp** (`--viz-seq-*`): sand down into the Atlantic on light, deep ocean up to sand on dark.

### Named Rules
**One Job per Colour.** Atlantic means act or navigate, Shu means contribute, Sahara means the frame, category colours mean a category. Nothing borrows another's job.

**The Frame Stays Navy.** The frame — header, strip, footer, contribute band — is navy in both themes; only its depth changes. Content, the home hero included, follows the theme.

## Typography

**Titles and figures:** Vollkorn (Friedrich Althausen, SIL OFL), 600, with lining tabular figures for statistics.
**Everything else:** Fira Sans (Erik Spiekermann / Carrois, SIL OFL) at 400, 500, 600 and 700; Fira Mono for code only. `--font-ui` is the interface face and resolves to Fira Sans.

### Hierarchy
- **Display** (Vollkorn 600, clamp 38–60px, 1.04): the home title.
- **Page title** (Vollkorn 600, 44px): every route's h1.
- **Headline** (Vollkorn 600, clamp 30–40px): home section titles.
- **Figure** (Vollkorn 600, clamp 30–42px, lining tabular): home statistics.
- **Title** (Vollkorn 600, 21–24px): panel titles, category names in the key, destination names, team names.
- **Lede** (Fira Sans 400, 18px, 1.6): introductions under titles, max 36em.
- **Body** (Fira Sans 400, 16px, 1.6): all reading text, `text-wrap: pretty`.
- **Button / Nav** (Fira Sans 500, 15px): every button and header link, sentence case.
- **Label** (Fira Sans 600, 13px): field labels, statistic terms, column heads, footer heads. Secondary text colour on paper, Sahara on the frame.

### Named Rules
**No Capitals, No Mono.** Labels are sentence-case Fira Sans semibold. The ring's category names are the one exception: they are lettered in capitals the way a map letters its regions.

**Labels Name Data.** A label appears only where it names a figure, a field or a column; there are no eyebrows above headings.

## Layout

A 1100px container with 32px side padding (16px on phones), everything left-aligned and ragged right. Home sections sit 72px apart (52px at 600px and below). Analytics figures (`.panel--viz`) break out to 1320px so the charts get width.

The home hero is a two-column head (title and lede left, search and buttons right, aligned to the bottom) above the ring at full width with its scale; it stacks at 1024px. Statistics run five across (three at 1024px, two at 600px). The category key is two columns of rows; "Beyond the map" is an index of ruled rows.

### Breakpoints in use
- **1180px and below:** the header switches to the menu button.
- **1024px and below:** the home head, category key and contribute band stack; the footer goes two across.
- **600px and below:** single columns throughout; the ring's smallest centre sets its wordmark at 9px.
- **560px and below:** the header's "Add a project" button hides (it stays in the mobile menu).

## Elevation & Depth

Flat. Depth comes from the frame against paper and from rules: a 1.5px ink rule opens a section or figure, a 1px border hairline separates rows. The chart tooltip keeps its shadow; nothing else has one.

### Named Rules
**Rule, Not Box.** A figure or section starts on an ink rule and has no fill or side borders. Only things you press or open are outlined.

## Shapes

Everything square takes a 2px corner: buttons, inputs, selects, chips, dialogs, link panels and cards. Category dots, avatars and the ring are circles. Category dots carry a faint inset ink ring so the pale cryosphere dot holds its edge.

## Components

### Buttons
- **Outline (default):** transparent, 1.5px ink outline, ink text, 46px tall; hover fills ink.
- **Primary:** Atlantic fill and outline, paper text; the search submit and "Join the Discord" on About.
- **Contribute:** Shu fill, paper text; "Add a project" only.
- **On the frame:** paper outline and text; hover fills paper with frame text.

### Inputs / Fields
- **Home search:** card-filled field with the 1.5px ink outline, joined to the Atlantic button. It is a plain GET form to `/projects?q=`.
- **Directory and chart fields:** 1.5px ink outline, 2px corners, card fill, Fira Sans semibold labels above.
- **Filter bar (analytics):** a sticky strip on paper between an ink rule and a hairline.

### Cards / Containers
- **Panel:** an open figure: ink rule on top, title, description, the chart or table, notes and source.
- **Link panel, blog card, talk card, project dialog:** card fill, 1px border, 2px corners.

### Navigation
- **Community strip and header:** the frame. Nav links in on-frame-muted, the current page in on-frame with a 2px Sahara underline; the Shu "Add a project" button, GitHub link and theme toggle. Analytics is a disclosure over a list of links.
- **Footer:** the frame with a Sahara hairline on top, the name in Vollkorn, Sahara column heads, paper links.

### Ecosystem Ring (signature)
On the home page the ring sits on the page ground with that ground between its slices, like the white borders on a printed map, inside a scale of one tick per 1% of the projects shown and a long tick every 10%, drawn in `--hero-line`. The centre plate is outlined in the same colour. The ring and the category key below share one picked category (`lib/home/picked-category.ts`); opening a category in the key outlines it on the ring, and zooming the ring opens it in the key. The chart's own search row is hidden on the home page so the page search is the only one on the first screen.

## Do's and Don'ts

### Do:
- **Do** keep the frame for the chrome and the contribute band only; content follows the theme.
- **Do** open sections and figures on an ink rule instead of a box.
- **Do** set titles in Vollkorn and everything else in Fira Sans, sentence case.
- **Do** keep category colours on data only, with ink labels on them.
- **Do** take every figure from the data snapshot.

### Don't:
- **Don't** use monospace or capitals for labels, or add eyebrows above headings.
- **Don't** append arrows to link text; mark only links that leave the site (↗).
- **Don't** use Shu for anything but contributing, or Sahara as text on paper.
- **Don't** use shadows or rounded cards to separate content.
- **Don't** follow the OS colour scheme; light is the default and dark is chosen.
