# Design system

Geist Sans provides reading text and controls. Geist Mono identifies numerical values, equations in plain text and the small uppercase section labels. The folded triangular mark is built from rising segments. The dark canvas is #080b12, panels #0e121d, borders #242c3b and action blue #345fe4. All ordinary surfaces reference theme variables in globals.css. Plot areas use a fixed dark coordinate field for consistent data colors in both themes.

Blue marks a model or negative class, violet the positive class, teal the exact fit or projection and amber the trajectory or error. Dashed strokes distinguish reference lines. Do not rely on hue alone for labels. Use thin grids with high-contrast marks and keep text outside dense graphics.

The page container is 88% wide up to 1,280 px. Workspaces use 94% up to 1,480 px. Controls wrap and the parameter panel stacks on narrow screens. Use semantic controls, visible focus outlines, Radix modal focus management and accessible names for icon buttons. Motion handles dialogs. GSAP interpolates the path between computed steps. Reduced motion removes transitional motion and shows discrete steps.