# Crisis Command cabinet explorer

Replaced the cabinet table with an interactive five-role selector and a focused responsibility panel. Includes keyboard navigation, selected-state styling, responsive phone layout and readable content without JavaScript. Cent$ible promotion remains removed; its archive remains intact.

Verified in headless Chromium at 320, 390, 768 and 1440 pixels: all five role selections, keyboard switching, and no horizontal overflow in the cabinet section. Inspected desktop and phone screenshots. External requests were blocked during these local checks, so live CMS overrides were not tested. Static routes, local references, module imports and search checks passed. Mobile bundle rebuilt.

Deploy the full package through the existing GitHub workflow. No database migration required.

## Visual refinement

Replaced plus/minus controls with directional indicators, refined the selected role highlight and panel spacing, and added an inset decision prompt. Phones use a labeled native role selector to keep details near the control. Tested all five selections at 320, 390, 768 and 1440 pixels, including desktop keyboard navigation and horizontal overflow checks. Inspected desktop and phone renders.

## Audit fixes

Removed the duplicate three-role summary from Next Edition. The existing five-role summary and link to the cabinet explorer remain. Adjusted only the About cover heading and Home stage heading at widths up to 360px; the Home hero is unchanged. Verified both headings fit at 320px without clipping or hiding page overflow. Added About to the responsive browser regression suite and checks for the five-role Next Edition summary. No SQL changes required.
