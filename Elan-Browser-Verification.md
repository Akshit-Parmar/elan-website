# Élan preview and tutorial browser verification
12 December 2026

Tested the local source used for Elan-Complete-Website-Responsive-Tutorial.zip, not the currently deployed site. No application changes were required by these additional checks.

| Browser runtime | Preview layout | Tutorial layout/forms | Five complete role walkthroughs |
|---|---|---|---|
| Chromium (previous release checks) | Passed | Passed | Passed |
| Playwright Firefox 162.0 | Passed | Passed | Passed |
| Playwright WebKit 27.2, Linux headless | Passed | Passed | Passed |

Each layout suite covers 320×568, 390×844, 844×390, 768×1024, 1024×768, 1440×900 and 1920×1080. Checks include horizontal overflow, adviser bounds, directive form submission and absence of admin controls on the public preview. Preview tests use reduced motion.

The role suite covers all five cabinet roles, actual practice controls, completion gates, consequences, shared scoring, exit and replay. It asserts no same-origin live API calls, no live commands, no camera access and no uncaught browser errors. Map services are stubbed in the role suite; this does not verify real map performance, 3D graphics or external data availability.

## Not verified
- Apple Safari application on macOS or iOS. Linux WebKit testing is engine coverage, not Apple-device certification.
- Physical iPhone, iPad, Android phones or tablets: no connected devices or device-testing account was available.
- Branded Edge, Chrome, Samsung Internet, Opera or Brave installations. Chromium results do not certify every Chromium-based browser.
- All operating systems, accessibility settings, networks or browser extensions.
- Live deployment status.

## Reproduce
From game-server with project dependencies and Playwright browser binaries installed:

    TEST_BROWSER=firefox node tests/tutorial-layout-browser.mjs
    TEST_BROWSER=firefox node tests/preview-layout-browser.mjs
    TEST_BROWSER=firefox PUBLIC_TUTORIAL=1 node --experimental-strip-types tests/role-tutorial-browser.mjs

Replace firefox with webkit for WebKit. Build the root website first for preview tests. Browser suites use ports 4181, 4182 and 4183; run tests using the same port sequentially. This environment ran headless WPE WebKit with PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 because the package validator required GTK libraries only needed by its graphical backend; headless execution completed successfully.

No new website push is necessary for these verification-only changes. The previous complete website ZIP remains the application release.
