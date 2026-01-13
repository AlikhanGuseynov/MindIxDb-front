# UI Style Guide (Minimal PrimeNG)

## Goal
Minimalist, neutral interface aligned with current `app-sidebar` and `app-header` styles.
Clean whites, soft grays, thin borders, restrained accents, PrimeNG controls.

## Color & surfaces
- Base background: `bg-white` or `bg-gray-50` for page canvas.
- Card surface: `bg-white` with `border border-gray-200`.
- Muted text: `text-gray-500` / `text-gray-400`.
- Primary text: `text-gray-900`.
- Status accents: emerald/rose only for semantic status.

## Typography
- Titles: `text-base font-semibold` or `text-lg font-semibold`.
- Section labels: `text-xs` or `text-sm font-semibold`.
- Meta text: `text-xs text-gray-400`.
- Avoid decorative fonts; stick to existing app defaults.

## Spacing & radius
- Layout: `px-6 py-4` or `px-8 py-6`.
- Cards: `p-4` to `p-6`.
- Gaps: `gap-2` to `gap-4`.
- Radius: `rounded-lg` / `rounded-xl` / `rounded-2xl` only.

## Buttons (PrimeNG)
- Primary action: `p-button-outlined p-button-secondary`.
- Subtle action: `p-button-text p-button-secondary`.
- Avoid heavy gradients or colored backgrounds.

## Inputs (PrimeNG)
- Use `pInputText`.
- Class: `rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm`.

## Navigation
- Active state: `bg-gray-100` with `text-gray-900`.
- Hover state: `hover:bg-gray-50`.

## Cards
Pattern:
- `rounded-2xl border border-gray-200 bg-white p-6`
- Title: `text-base font-semibold text-gray-900`
- Subtitle: `text-sm text-gray-500`

## Tables
- Header: `text-xs text-gray-400`.
- Row divider: `border-t border-gray-100`.
- Cell: `text-sm text-gray-500`, key cells `text-gray-900`.

## Iconography
- Use PrimeIcons (pi). Keep icon size `text-xs`–`text-sm`.
- Icon containers: `h-10 w-10 rounded-lg border border-gray-200 text-gray-500`.

## Example header
`border-b border-gray-200 bg-white px-6 py-4`

## Example sidebar
`border-r border-gray-200 bg-white w-64`

## Avoid
- Glassmorphism, gradients, heavy shadows.
- Large color blocks.
- Mixed border radii.
