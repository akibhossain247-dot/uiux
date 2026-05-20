# Brand Specification - Sunpower Payroll System

## Visual Identity
The system uses a refined "Corporate Light" aesthetic, combining a warm neutral foundation with a high-contrast corporate gold accent. The tone is professional, trustworthy, and data-dense.

## Color Tokens (OKLch)
- **--bg**: `oklch(97% 0.005 95)` (Warm neutral light background)
- **--surface**: `oklch(100% 0 0)` (Pure white for cards)
- **--fg**: `oklch(20% 0.015 80)` (Deep charcoal for primary text)
- **--muted**: `oklch(55% 0.015 80)` (Grey for secondary text)
- **--border**: `oklch(92% 0.01 95)` (Soft hairline borders)
- **--accent**: `oklch(72% 0.16 85)` (Sunpower Corporate Gold)
- **--sapphire**: `oklch(55% 0.20 260)` (Secondary - Trust/Finance)
- **--emerald**: `oklch(65% 0.20 160)` (Success/Paid)
- **--ruby**: `oklch(55% 0.22 25)` (Error/Overdue)

## Typography
- **Display**: `'Outfit', sans-serif` (Geometric, modern)
- **Body**: `'Outfit', sans-serif`
- **Monospace**: `'JetBrains Mono', monospace` (For all financial figures and IDs)

## Layout Posture
- **Radii**: `10px` for cards and major containers, `6px` for buttons and inputs.
- **Borders**: `1px` solid, using `--border`.
- **Shadows**: Soft, low-diffusion elevation for interactive elements.
- **Density**: High-density data grids with zero padding between cells in bulk tables (as requested).

## Hierarchy & Rhythm
- One primary action per screen (e.g., "Run Payroll").
- Use the gold accent only for active states, primary buttons, and critical status markers.
- Monospace figures must be right-aligned and use `font-variant-numeric: tabular-nums`.
