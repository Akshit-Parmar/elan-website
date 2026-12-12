# Preview and tutorial layout update — 12 December 2026

## Changes
- Compact adviser layout for landscape phones keeps the highlighted control above the guidance panel.
- Tutorial scroll positioning reserves space appropriate to the viewport.
- Each new instruction starts at the top of Mira’s speech panel.
- Public tutorial navigation wraps without changing the in-game tutorial header.
- Preview buttons align consistently and fill the available width on small phones.
- Reduced-motion preview headlines wrap instead of being clipped.
- Guidance controls have a larger touch target; long speech panels remain scrollable.

## Verification
Browser layout checks cover 320×568, 390×844, 844×390, 768×1024, 1024×768, 1440×900 and 1920×1080. They check the public preview, role chooser, guidance overlay and actual directive form. Role walkthroughs exercise all five roles, completion gates, consequences, scoring, exit and replay. Public practice must issue no live game API requests. The existing 24 access tests protect private game routes and country records.

These are Chromium-based checks, not physical-device certification. Safari/iOS and device-specific graphics behavior have not been verified by this release. No claim of zero bugs across every browser or device is made.

## Upload
Replace the matching repository files and push as usual. Both website and game builds must deploy successfully. No database migration is needed. This package does not itself change the live site.
