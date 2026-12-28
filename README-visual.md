# Christmas Town • Visual replacements
Merge public/ into the repo root. These are regenerated standalone shots from the supplied references. Preserve the other backgrounds and all game code. Check /dev at 16:9, ultrawide and portrait. Compare the frames before and after the breakdown and disappearance, and both views of the Toymaker. Recalibrate hotspots if a prop shifted. Keep accessible labeled actions available on narrow displays.

For a centered cover image, use scale = max(viewportWidth/1672, viewportHeight/941). Project a point (u,v) in normalized image space as x = viewportWidth/2 + (u - 0.5)*1672*scale and y = viewportHeight/2 + (v - 0.5)*941*scale. Use the actual scene container as viewport. If off-screen provide a visible action button.

## Estimated target centers on the regenerated images
Use these as image-space percentages for the projection above. The project code itself is unchanged.
- car-broken ignition key (34, 89), previously (39, 62). Keep a fixed "Try ignition" button inside the safe area. The old spot is closer to the warning light.
- figure-disappears exit action (50, 66). This is a navigation control, not a depicted handle.
- toy-shop-interior village (24, 49), shelf (35, 38), workbench (51, 51), music box (73, 49), exit (84, 43).
- music-box-open lid / dancer (51, 44). post-office-key brass shaft (52, 53).
- Keep Back fixed in the UI. Check labels against the actual artwork before shipping.
