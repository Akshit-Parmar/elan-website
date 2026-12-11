# Elevation terrain release

## Behaviour
The atlas starts in MapLibre 3D terrain: real Terrarium elevation heights create a raised ground mesh, with draped cartographic roads, rivers, borders and labels. Pitch defaults to 55 degrees and elevation is not exaggerated (1x). Right-drag rotates/tilts; mouse-wheel zoom, Top-down/Tilt terrain and North controls are included. Himalayas/Everest, Western Ghats/Lonavala and Alps/Mont Blanc shortcuts open mountain views. This is cartographic terrain, not Google Earth satellite photography or photogrammetry.

If WebGL initialization fails or the context is lost, the game automatically switches to elevation-derived shaded relief in Canvas2D. No browser settings change is requested. That view has ridge/valley shading but is not rotatable 3D. A plain street-map mode is also available. Switching modes preserves the viewport.

## Performance choices
Only one map renderer is mounted. MapLibre uses two workers, eight parallel image requests, a device-pixel-ratio cap of 1.5 and an 80-tile cache limit. DEM zoom is capped at 12, with overzooming rather than unlimited higher-resolution terrain requests. Rendering is event-driven, without an application animation loop. The 2D relief fallback allows four concurrent elevation downloads, keeps a one-tile buffer, updates after movement and cancels unloaded tiles or removed layers. ImageBitmap decoding and a single typed-array shading pass limit CPU work. These are bounded resource settings, not a guarantee of a particular frame rate on every device.

## Data and limits
Terrain Tiles (Mapzen / AWS Open Data): https://registry.opendata.aws/terrain-tiles/
Tiles: https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png
Decode: R*256 + G + B/256 - 32768 metres. Source resolution/vintage varies geographically. See TERRAIN-ATTRIBUTION.md for source-provider credits and links. Source datasets include SRTM, USGS and other regional datasets. Internet is required for terrain and map tiles. No API key is required by the configured public endpoints. Coverage and service availability are external dependencies. The release does not bundle the planet's elevation tiles.

## Verification and important limitation
Production and single-file builds are checked. Tests validate elevation decoding (including negative elevations), slope-dependent shading, and the MapLibre style against its official schema. Browser review verifies the compatibility fallback, real hillshading at Everest and the Western Ghats, wheel zoom, and preservation of location when switching modes. The test browser reports GL_RENDERER=Disabled and cannot create a WebGL context. Consequently the raised 3D renderer and its frame rate were NOT visually verified on GPU hardware in this environment; the fallback was. No browser security/graphics settings were changed. Windows file:// execution and physical-device performance were not directly tested.

Final validation: 55 core/API/auth/data/geography/terrain/save tests plus 4 intelligence/portable-output tests passed (59 total). MapLibre is pinned to patched version 5.24.1; dependency audit reports zero known vulnerabilities. A 390px iframe check shows no document horizontal overflow.
