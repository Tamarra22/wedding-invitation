# Design Specification: Clean Wedding Invitation Website

**Date:** 2026-09-22  
**Status:** Approved by User  
**Reference Source:** `reference/wedding-site.html` (Canva export)  
**Target Output Directory:** `site/` (isolated from reference)

---

## 1. Executive Summary & Intent

The objective is to faithfully recreate the visual aesthetics, luxury typography, arch cards, and section flow of the Canva reference (`reference/wedding-site.html`) into a clean, lightweight, fully responsive, and maintainable web project located in `site/`. 

The reference file remains 100% untouched for reference purposes. The new site will be built using clean, human-readable HTML5, Vanilla CSS3, and modern lightweight JavaScript. It is architected specifically so that non-technical users or developers can:
1. Easily edit details (names, dates, times, venues, Google Maps links).
2. Easily configure or update the live countdown target date.
3. Completely delete or comment out optional sections (such as Program / Timeline or Reception Details) without breaking layout, padding, or neighboring components.
4. Replace placeholder images with personal local photos by dropping files into `site/assets/images/`.

---

## 2. Architecture & File Structure

```text
wedding-invitation/
├── docs/
│   └── superpowers/
│       └── specs/
│           └── 2026-09-22-wedding-invitation-site-design.md
├── reference/
│   └── wedding-site.html              # Pure reference (untouched, not deployed)
└── site/                              # Production deployment root
    ├── index.html                     # Semantic, modular HTML with clear section boundaries
    ├── css/
    │   └── styles.css                 # Clean CSS with design tokens and responsive media queries
    ├── js/
    │   └── main.js                    # Live countdown, audio controller, RSVP handler
    └── assets/
        ├── images/                    # Local images and named user photo placeholders
        └── audio/                     # Background music track (optional)
```

---

## 3. Visual Design System

### 3.1 Color Palette
- **Background Primary:** `#FAF8F5` (Soft warm ivory / alabaster)
- **Background Secondary / Cards:** `#FFFFFF` (Crisp white for arch cards)
- **Background Accent:** `#F3EFEA` (Warm muted neutral for alternating contrast sections)
- **Typography Primary:** `#272625` (Deep luxury charcoal / near-black)
- **Typography Secondary:** `#66615E` (Muted warm gray for descriptions and sub-labels)
- **Border & Line Accent:** `#E2D9D0` (Delicate gold-sand hairpins and borders)
- **Button / Interactive Accent:** `#3A3836` (Hover `#1E1D1C`)

### 3.2 Typography Hierarchy
- **Primary Serif (Headings, Names):** `'Cormorant Garamond', Georgia, serif` (or `'Playfair Display'`)
  - Characterized by high contrast strokes and luxury editorial presence.
- **Romantic Script (Flourishes):** `'Pinyon Script', 'Alex Brush', cursive`
  - Used for words like *"and"*, *"to celebrate the joyous union of"*, *"the"*.
- **Body & Metadata Sans-Serif:** `'Montserrat', 'Jost', sans-serif`
  - Clean, modern, high-legibility sans-serif for dates, times, addresses, and form controls.

### 3.3 Card & Container Motif
- **Arch Top Frames:** `border-radius: 220px 220px 16px 16px` for portraits and hero features.
- **Pill / Oval Containers:** Rounded pill badges for dates, buttons, and countdown units.
- **Max Content Width:** Mobile-first container capped at `600px` for mobile/tablet presentation, centered gracefully on desktop screens with atmospheric ivory borders and subtle drop shadows.

---

## 4. Section Breakdown & Customization Architecture

Every section in `site/index.html` will be wrapped in distinct, self-contained comments:

```html
<!-- ========================================== -->
<!-- SECTION: [NAME]                            -->
<!-- To remove this section, delete or comment  -->
<!-- out the entire block from START to END.    -->
<!-- ========================================== -->
<section id="section-id" class="invitation-section">
  ...
</section>
<!-- END SECTION: [NAME] -->
```

### 4.1 Welcome / Invitation Header
- Elegant intro text: *"You're cordially invited"*
- Floating ambient audio toggle button (Play / Mute).

### 4.2 Hero Section (Arch Portrait)
- Arch-framed couple portrait.
- Primary names: **Melanie & Terry** (easily editable).
- Subtitle: *"to celebrate the joyous union of"* in script typography.

### 4.3 Date & Location Highlight
- Big date callout: **26 June 20XX**
- Time: *Six o'clock in the evening*
- Venue: *Evergreen Gardens Villa, Weddville, CA*

### 4.4 Live Countdown Timer (Configurable)
- Displays: **Days | Hours | Minutes | Seconds** in clean pill cards.
- **Configuration Mechanism:**
  - Configurable via a single constant in `site/js/main.js`:
    ```javascript
    const WEDDING_CONFIG = {
      targetDate: "2026-06-26T18:00:00", // Easily change date and time here!
      venueName: "Evergreen Gardens Villa",
      directionsUrl: "https://maps.google.com/?q=Evergreen+Gardens+Villa"
    };
    ```
  - Also mirrored as an HTML attribute `data-target-date="2026-06-26T18:00:00"` for instant zero-JS fallback or declarative setup.

### 4.5 Venue & Directions
- Venue Name & Address details.
- Interactive **"Get Directions"** button linking directly to Google Maps / Apple Maps.
- Editable via HTML and `WEDDING_CONFIG.directionsUrl`.

### 4.6 Program / Itinerary (Optional / Modular)
- Step-by-step timeline:
  - 3:30 PM — Guests Arrive
  - 4:00 PM — Wedding Ceremony
  - 5:00 PM — Cocktails & Photos
  - 6:30 PM — Dinner & Speeches
  - 8:00 PM — First Dance & Party
- Program photo frame with dedicated placeholder.
- **Self-contained:** Can be edited or completely deleted if the client chooses not to include an itinerary.

### 4.7 Reception Details (Optional / Modular)
- Venue room details, dinner style, bar info, and celebration notes.
- **Self-contained:** Can be removed with zero layout side-effects.

### 4.8 Dress Code Section
- Attire guidelines for Ladies and Gentlemen.
- Visual aesthetic color palette swatches.

### 4.9 Gift Guide / Registry
- Warm message regarding presence as the greatest gift.
- Optional registry links (Amazon, Honeyfund, or bank details).

### 4.10 Wedding Entourage (Optional / Modular)
- Bridesmaids, Groomsmen, Maid of Honor, Best Man, Flower Girl, Ring Bearer.
- Photo slot with dedicated placeholder.

### 4.11 Unplugged Ceremony
- Respectful reminder to silence phones and let photographers capture the moment.

### 4.12 Interactive RSVP
- Guest name input, attendance status (Joyfully Accepts / Regretfully Declines), guest count selector, dietary preferences / notes.
- Client-side validation with pleasant confirmation alert or webhook hookup.

### 4.13 Save The Date / Calendar Integration
- *"Add to Google Calendar"* one-click link + Apple Calendar `.ics` file support.

### 4.14 Closing Message & Footer
- Heartfelt couple signoff + copyright/credits.

---

## 5. Photo Placeholder Architecture

To solve the Canva broken `blob:` URLs and make photo customization foolproof:
1. Working media assets from the Canva reference are downloaded and stored locally in `site/assets/images/`.
2. For sections with broken `blob:` images or photos intended to be swapped:
   - Clear filenames are used:
     - `hero-portrait.jpg`
     - `venue-photo.jpg`
     - `program-photo.jpg`
     - `entourage-photo.jpg`
     - `rsvp-bg.jpg`
     - `closing-photo.jpg`
   - In `index.html`, every photo slot contains an explicit HTML comment guide:
     ```html
     <!-- PHOTO SLOT: Replace 'assets/images/program-photo.jpg' with your own image file -->
     <div class="arch-frame">
       <img src="assets/images/program-photo.jpg" alt="Wedding Program" class="arch-img" />
     </div>
     ```
   - Professional, styled placeholder assets with subtle wedding photography visuals are placed in `assets/images/` so the site looks complete out-of-the-box until custom photos are provided.

---

## 6. Responsive Design & Cross-Device Compatibility

- **Mobile First (360px – 480px):** Single-column vertical stream, full viewport width padding, touch-friendly buttons (minimum 44px tap targets).
- **Tablet (768px):** Centered card container (approx. 560px - 620px wide) simulating an invitation suite card with soft surrounding backdrop.
- **Desktop (1024px+):** Centered luxury editorial experience. Smooth scroll, sticky floating audio toggle, elegant margins.

---

## 7. Verification & Acceptance Criteria

1. **Isolation:** `reference/wedding-site.html` remains unmodified.
2. **Visual Fidelity:** Colors, typography, arch shapes, and layout closely match the reference design.
3. **Modularity:** Deleting any optional section (e.g. Program or Reception) leaves all other sections rendering perfectly without gaps or offset errors.
4. **Configurability:** Changing the date in `main.js` immediately updates the live countdown timer.
5. **No External Breakages:** Zero reliance on Canva CDN or expired `blob:` URLs; all assets load locally.
6. **Mobile Responsiveness:** Tested and verified on standard mobile and desktop viewport sizes.
