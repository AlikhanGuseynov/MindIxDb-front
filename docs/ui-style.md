UI Style Guide (Shadcn-inspired PrimeNG, Minimal)
Goal

Минималистичный enterprise UI: светлые поверхности, серые границы, синий акцент. Основа — PrimeNG компоненты + Tailwind классы. Визуально близко к shadcn (calm, clean, structured), но без копирования shadcn-компонентов: только PrimeNG.

Color & surfaces

Используем семантические токены (CSS variables), чтобы можно было менять тему централизованно.

Surfaces

Page background: var(--surface-ground) → Tailwind: bg-white

Card surface: var(--surface-card) → bg-white border border-gray-300

Overlay / popover: var(--surface-overlay) → bg-white border border-gray-300

Borders: var(--surface-border) → border-gray-300

Text

Primary text: var(--text-color) → text-gray-900

Secondary/muted text: var(--text-color-secondary) → text-gray-700

Brand accent

Primary accent: var(--primary-color) (blue)

On primary: var(--primary-color-text) (white)

Focus ring: var(--focus-ring) (blue-ish)

Status

Success: emerald (только по смыслу)

Warning: amber (только по смыслу)

Danger: rose/red (только по смыслу)

Typography

Font: системный/Inter (как в app по умолчанию)

Titles: text-base font-semibold / text-lg font-semibold

Section labels: text-xs font-semibold / text-sm font-semibold

Meta text: text-xs text-gray-700

Без декоративных шрифтов

Spacing & radius

Page paddings: px-6 py-4 (или px-8 py-6 на широких)

Cards: p-4 / p-6

Gaps: gap-2–gap-4

Radius: rounded-lg / rounded-xl / rounded-2xl (не смешивать в рамках одного блока)

Shadows

По умолчанию: shadow-none или максимум shadow-sm

Никаких “glow”, градиентов, стекла

Buttons (PrimeNG)

Принцип: спокойные кнопки без “заливки” на каждом шаге.

Primary action (главная): p-button p-button-outlined

Secondary action: p-button p-button-text

Destructive: p-button p-button-text p-button-danger (или outlined, если нужно)

Доп. правила:

Не использовать яркие заливки на больших площадях.

Иконки: pi + размер text-sm.

Inputs (PrimeNG)

Использовать: pInputText, pDropdown, pCalendar, pTextarea

Общий класс:

rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm

Focus:

focus:border-blue-300 + лёгкий ring через тему (--focus-ring)

Navigation

Sidebar/Header: белое + серый border

Active item: bg-blue-50 text-blue-900

Hover: hover:bg-blue-50

Иконки в навигации: text-blue-500 только для active/важных

Cards

Pattern:

Container: rounded-2xl border border-gray-300 bg-white p-6 shadow-none

Title: text-base font-semibold text-gray-900

Subtitle: text-sm text-gray-700

Divider: border-t border-gray-100

Tables (PrimeNG)

Header: text-xs text-gray-700

Row divider: border-t border-gray-100

Cell: text-sm text-gray-700, ключевые значения text-gray-900

Без вертикальных линий, без тяжёлых grid-бордеров

Iconography

PrimeIcons (pi)

Размер: text-xs–text-sm

Icon container:

h-10 w-10 rounded-lg border border-gray-300 text-blue-500 flex items-center justify-center

Example header

border-b border-gray-300 bg-white px-6 py-4

Example sidebar

border-r border-gray-300 bg-white w-64

Avoid

Градиенты, glassmorphism, heavy shadows

Большие цветные блоки

Смешение радиусов в одном компоненте/карточке

Перегруженные тултипы
