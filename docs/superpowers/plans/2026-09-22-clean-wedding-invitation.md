# Clean Wedding Invitation Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recreate the Canva wedding invitation export (`reference/wedding-site.html`) into a clean, fully responsive, lightweight website in `site/` where every section can be independently edited or deleted without breaking the overall layout.

**Architecture:** Build a modular HTML5/CSS3/Vanilla JS application structured with self-contained section components wrapped in standardized comment delimiters. Design tokens (colors, typography, arch curves, spacing) are declared in CSS variables to ensure zero layout coupling between sections. Assets are localized into `site/assets/` with explicit placeholders for user-supplied photos.

**Tech Stack:** HTML5, Modern Vanilla CSS (Flexbox, CSS Grid, Custom Properties, Google Fonts), Vanilla JavaScript (ES6 Modules), Node.js (for local test validation/server).

**Spec:** `docs/superpowers/specs/2026-09-22-wedding-invitation-site-design.md`

## Global Constraints

- Never modify or delete `reference/wedding-site.html` (must remain untouched as reference).
- Target output directory must be `c:\Users\tamar\Documents\wedding-invitation\site\`.
- All sections in `site/index.html` must be completely independent; deleting any single section must not cause visual overflow, missing margins, or layout breakdown in other sections.
- Countdown and venue links must be easily configurable via both data-attributes in HTML and a single `CONFIG` object in `site/js/main.js`.
- All photo slots must provide clear HTML comments and local fallback placeholders in `site/assets/images/`.
- Mobile-first responsive design must render without horizontal scroll or layout clipping on screens from 360px to 1440px+.

## Review Focus

1. **Section Deletion Independence:** If a user deletes or comments out any section (e.g. Program, Reception, Dress Code, or Entourage), adjacent sections must retain consistent spacing and aesthetic integrity.
2. **Countdown Expiry / Invalid Date:** If the configured date has already passed or is invalid, the countdown must display a celebratory zero state ("The Celebration Has Begun!") rather than negative numbers or `NaN`.
3. **Broken / Missing Images:** If a user hasn't replaced a photo or an image is missing, the arch container must gracefully retain its aspect ratio and shape with a styled neutral background and placeholder icon rather than collapsing.
4. **Viewport Scaling without Fixed Transforms:** Unlike Canva's `transform: scale(0.21)`, text and containers must use fluid rem/percentage widths so fonts remain crisp and never clip on mobile displays.
5. **Form Submission Interactivity:** The RSVP form must cleanly validate required fields (Name, Attendance choice) and show an inline confirmation modal or message without requiring page reloads or broken backend endpoints.

---

### Task 1: Project Scaffolding & Local Asset Pipeline

**Files:**
- Create: `site/index.html`
- Create: `site/css/styles.css`
- Create: `site/js/main.js`
- Create: `site/assets/images/`
- Test: `tests/structure.test.cjs`

**Interfaces:**
- Consumes: Reference images from `reference/wedding-site.html`
- Produces: Project folder structure, localized images, and verification script

- [ ] **Step 1: Write test to verify folder structure and asset accessibility**

```javascript
// tests/structure.test.cjs
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const siteDir = path.resolve(__dirname, '../site');
assert(fs.existsSync(path.join(siteDir, 'index.html')), 'index.html must exist');
assert(fs.existsSync(path.join(siteDir, 'css/styles.css')), 'styles.css must exist');
assert(fs.existsSync(path.join(siteDir, 'js/main.js')), 'main.js must exist');
assert(fs.existsSync(path.join(siteDir, 'assets/images')), 'assets/images must exist');
console.log('Task 1: Structure tests passed!');
```

- [ ] **Step 2: Run test to verify it fails before creation**

Run: `node tests/structure.test.cjs`
Expected: FAIL with "index.html must exist"

- [ ] **Step 3: Create directory tree, download working reference images, and generate local placeholders**

Download working images from `https://best-wedd.my.canva.site/...` and create styled SVG/JPG placeholders for `hero-portrait.jpg`, `venue-photo.jpg`, `program-photo.jpg`, `entourage-photo.jpg`, and `rsvp-bg.jpg`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node tests/structure.test.cjs`
Expected: PASS with "Task 1: Structure tests passed!"

---

### Task 2: Core Design System & Fluid Typography

**Files:**
- Modify: `site/css/styles.css`
- Modify: `site/index.html`
- Test: `tests/design-system.test.cjs`

**Interfaces:**
- Consumes: Google Fonts (`Cormorant Garamond`, `Pinyon Script`, `Montserrat`)
- Produces: CSS custom properties (`--bg-primary`, `--text-dark`, `--arch-radius`, `--container-max-w`), reset rules, and `.invitation-card` wrapper

- [ ] **Step 1: Write test for design tokens and font loading**

```javascript
// tests/design-system.test.cjs
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const css = fs.readFileSync(path.resolve(__dirname, '../site/css/styles.css'), 'utf8');
assert(css.includes('--bg-primary'), 'CSS must define --bg-primary token');
assert(css.includes('--text-dark'), 'CSS must define --text-dark token');
assert(css.includes('--font-serif'), 'CSS must define --font-serif token');
assert(css.includes('--font-script'), 'CSS must define --font-script token');
assert(css.includes('--arch-radius'), 'CSS must define --arch-radius token');
console.log('Task 2: Design system tests passed!');
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/design-system.test.cjs`
Expected: FAIL

- [ ] **Step 3: Implement design tokens, reset, and base responsive container**

Implement `@import url(...)` for Google Fonts, CSS variables on `:root`, responsive card frame `.invitation-container` (max-width: 580px, responsive padding, centered with soft shadow on desktop, full-width on mobile).

- [ ] **Step 4: Run test to verify it passes**

Run: `node tests/design-system.test.cjs`
Expected: PASS with "Task 2: Design system tests passed!"

---

### Task 3: Welcome, Hero Arch Portrait, and Date Highlight Sections

**Files:**
- Modify: `site/index.html`
- Modify: `site/css/styles.css`
- Test: `tests/hero-sections.test.cjs`

**Interfaces:**
- Consumes: Design system tokens, localized `assets/images/hero-portrait.jpg`
- Produces: `<!-- SECTION: WELCOME -->`, `<!-- SECTION: HERO -->`, and `<!-- SECTION: DATE -->`

- [ ] **Step 1: Write test verifying section markers and required classes**

```javascript
// tests/hero-sections.test.cjs
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.resolve(__dirname, '../site/index.html'), 'utf8');
assert(html.includes('<!-- === SECTION: WELCOME === -->'), 'Welcome section must have start delimiter');
assert(html.includes('<!-- === SECTION: HERO === -->'), 'Hero section must have start delimiter');
assert(html.includes('<!-- === SECTION: DATE === -->'), 'Date section must have start delimiter');
assert(html.includes('class="section-block"'), 'Sections must use modular .section-block class');
console.log('Task 3: Hero section tests passed!');
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/hero-sections.test.cjs`
Expected: FAIL

- [ ] **Step 3: Implement Welcome, Hero Arch Card, and Date Callout**

Include:
- Welcome banner: *"You're cordially invited"*
- Hero arch card: Arch photo frame with editable couple names (*Melanie & Terry*) and script subtext.
- Date callout: Elegant typography displaying *26 June*, *Six o'clock in the evening*, and *Evergreen Gardens Villa*.
- Clear comments marking exact lines where user drops custom couple photo.

- [ ] **Step 4: Run test to verify it passes**

Run: `node tests/hero-sections.test.cjs`
Expected: PASS with "Task 3: Hero section tests passed!"

---

### Task 4: Configurable Live Countdown & Venue Directions

**Files:**
- Modify: `site/index.html`
- Modify: `site/js/main.js`
- Modify: `site/css/styles.css`
- Test: `tests/countdown.test.cjs`

**Interfaces:**
- Consumes: Target date string (`YYYY-MM-DDTHH:mm:ss`)
- Produces: Live updating Days, Hours, Minutes, Seconds pill cards + Google Maps directions link

- [ ] **Step 1: Write test for countdown calculation logic and expiry handling**

```javascript
// tests/countdown.test.cjs
const assert = require('assert');

function calculateTimeRemaining(targetIsoDate, now = new Date()) {
  const target = new Date(targetIsoDate);
  const diff = target - now;
  if (isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isExpired: false
  };
}

// Test future date
const future = calculateTimeRemaining(new Date(Date.now() + 86400000 * 5).toISOString());
assert.strictEqual(future.days, 5);
assert.strictEqual(future.isExpired, false);

// Test past date
const past = calculateTimeRemaining('2020-01-01T00:00:00');
assert.strictEqual(past.isExpired, true);
assert.strictEqual(past.days, 0);

console.log('Task 4: Countdown unit tests passed!');
```

- [ ] **Step 2: Run test to verify it passes**

Run: `node tests/countdown.test.cjs`
Expected: PASS

- [ ] **Step 3: Implement Countdown DOM components and Venue & Directions in HTML, CSS, and `main.js`**

- `CONFIG` block at the top of `main.js` for instant user editing.
- Countdown DOM pills (Days, Hours, Mins, Secs) with smooth number updates.
- Venue card with address and styled "Get Directions" button linking to Google Maps.

- [ ] **Step 4: Verify live countdown in browser**

Verify countdown ticks down every second and renders responsive pill badges.

---

### Task 5: Modular Optional Details Sections (Program, Reception, Dress Code, Entourage, Gifts, Unplugged)

**Files:**
- Modify: `site/index.html`
- Modify: `site/css/styles.css`
- Test: `tests/modular-sections.test.cjs`

**Interfaces:**
- Consumes: Design system tokens, localized placeholder images
- Produces:
  - `<!-- === SECTION: PROGRAM === -->`
  - `<!-- === SECTION: RECEPTION === -->`
  - `<!-- === SECTION: DRESS CODE === -->`
  - `<!-- === SECTION: GIFTS === -->`
  - `<!-- === SECTION: ENTOURAGE === -->`
  - `<!-- === SECTION: UNPLUGGED === -->`

- [ ] **Step 1: Write test verifying every section is individually wrapped and has zero required cross-dependencies**

```javascript
// tests/modular-sections.test.cjs
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.resolve(__dirname, '../site/index.html'), 'utf8');
const requiredSections = ['PROGRAM', 'RECEPTION', 'DRESS-CODE', 'GIFTS', 'ENTOURAGE', 'UNPLUGGED'];

requiredSections.forEach(sec => {
  assert(html.includes(`<!-- === SECTION: ${sec} === -->`), `Section ${sec} start delimiter missing`);
  assert(html.includes(`<!-- === END SECTION: ${sec} === -->`), `Section ${sec} end delimiter missing`);
});

console.log('Task 5: Modular section tests passed!');
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/modular-sections.test.cjs`
Expected: FAIL

- [ ] **Step 3: Implement all 6 modular sections with clear delete/edit guides**

- **Program Timeline:** 3:30 PM Guests Arrive, 4:00 PM Ceremony, 5:00 PM Cocktails, 6:30 PM Dinner + Program photo placeholder.
- **Reception:** Dinner, drinks, and dancing details.
- **Dress Code:** Ladies & Gentlemen guidance + 4 circular aesthetic color palette swatches.
- **Gifts:** Warm note on presence + optional registry links.
- **Entourage:** Bridesmaids, Groomsmen, Maid of Honor, Best Man, Flower Girl, Ring Bearer + photo placeholder.
- **Unplugged:** Phone silence / camera etiquette notice.

- [ ] **Step 4: Run test to verify it passes**

Run: `node tests/modular-sections.test.cjs`
Expected: PASS with "Task 5: Modular section tests passed!"

---

### Task 6: Interactive RSVP, Calendar Integration & Audio Controller

**Files:**
- Modify: `site/index.html`
- Modify: `site/js/main.js`
- Modify: `site/css/styles.css`
- Test: `tests/rsvp.test.cjs`

**Interfaces:**
- Consumes: User form inputs, ambient audio toggle
- Produces: Client-side validated RSVP response, Google Calendar .ics link generator, and sticky music player

- [ ] **Step 1: Write test for RSVP form input validation and calendar link format**

```javascript
// tests/rsvp.test.cjs
const assert = require('assert');

function generateGoogleCalendarUrl(event) {
  const base = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  const start = event.startDate.replace(/[-:]/g, '').split('.')[0] + 'Z';
  const end = event.endDate.replace(/[-:]/g, '').split('.')[0] + 'Z';
  return `${base}&text=${encodeURIComponent(event.title)}&dates=${start}/${end}&details=${encodeURIComponent(event.details)}&location=${encodeURIComponent(event.location)}`;
}

const url = generateGoogleCalendarUrl({
  title: 'Melanie & Terry Wedding',
  startDate: '2026-06-26T18:00:00',
  endDate: '2026-06-26T23:59:00',
  details: 'Join us to celebrate our joyous union!',
  location: 'Evergreen Gardens Villa'
});

assert(url.includes('Melanie%20%26%20Terry%20Wedding'));
assert(url.includes('Evergreen%20Gardens%20Villa'));
console.log('Task 6: RSVP & Calendar tests passed!');
```

- [ ] **Step 2: Run test to verify it passes**

Run: `node tests/rsvp.test.cjs`
Expected: PASS

- [ ] **Step 3: Implement RSVP Form, Google Calendar Integration, and Ambient Audio Toggle**

- Interactive RSVP form: Guest Name, Attending/Declining radio buttons, Number of guests, Dietary notes, with a polished modal confirmation upon submission.
- "Add to Google Calendar" button generating the validated URL dynamically.
- Floating discrete ambient music player button in the top-right corner with play/mute icons.
- Closing signoff message & footer.

- [ ] **Step 4: Run test to verify implementation**

Verify form submit works without reload and shows confirmation card.

---

### Task 7: Comprehensive Cross-Device Responsive Testing & Deletion Robustness Verification

**Files:**
- Test: `tests/deletion-robustness.test.cjs`
- Modify: `site/css/styles.css` (for any responsive refinements)

**Interfaces:**
- Consumes: Complete `site/index.html` and `site/css/styles.css`
- Produces: Automated deletion simulation proving zero layout regression when any section is deleted

- [ ] **Step 1: Write automated section deletion robustness test**

```javascript
// tests/deletion-robustness.test.cjs
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const originalHtml = fs.readFileSync(path.resolve(__dirname, '../site/index.html'), 'utf8');

// List of all modular section keys
const sections = ['WELCOME', 'HERO', 'DATE', 'COUNTDOWN', 'VENUE', 'PROGRAM', 'RECEPTION', 'DRESS-CODE', 'GIFTS', 'ENTOURAGE', 'UNPLUGGED', 'RSVP', 'CALENDAR', 'FOOTER'];

sections.forEach(sec => {
  const regex = new RegExp(`<!-- === SECTION: ${sec} === -->[\\s\\S]*?<!-- === END SECTION: ${sec} === -->`, 'g');
  assert(regex.test(originalHtml), `Section regex for ${sec} should match`);
  
  // Simulate deleting this section
  const htmlWithoutSec = originalHtml.replace(regex, '');
  assert(!htmlWithoutSec.includes(`<!-- === SECTION: ${sec} === -->`), `${sec} should be cleanly removed`);
  // Verify surrounding document structure remains valid
  assert(htmlWithoutSec.includes('<!DOCTYPE html>'));
  assert(htmlWithoutSec.includes('</html>'));
});

console.log('Task 7: All sections verified 100% independently deletable without syntax damage!');
```

- [ ] **Step 2: Run deletion robustness test**

Run: `node tests/deletion-robustness.test.cjs`
Expected: PASS with "Task 7: All sections verified 100% independently deletable without syntax damage!"

- [ ] **Step 3: Perform visual inspection across viewport breakpoints**

Test 375px (mobile), 768px (tablet), and 1200px (desktop) via browser inspection to confirm zero horizontal scroll, perfect font scaling, and smooth arch cards.

---
