# Template Selector UI - Visual Guide

## Component Layout

### Collapsed State (Default)

```
┌─────────────────────────────────────────────────────────┐
│ ☑ Auto-generate OG image with backend API        🔄    │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ Template: Modern Blue                              ▼    │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                                                         │
│              [OG Image Preview]                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Expanded State (Showing Templates)

```
┌─────────────────────────────────────────────────────────┐
│ ☑ Auto-generate OG image with backend API        🔄    │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ Template: Modern Blue                              ▲    │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ Choose a template for your OG image background:        │
│                                                         │
│  ┌──────────────────┐    ┌──────────────────┐         │
│  │                  │    │                  │         │
│  │  [Blue Gradient] │    │  [Pink Gradient] │         │
│  │                  │    │                  │         │
│  │  Modern Blue  ✓  │    │     Sunset       │         │
│  └──────────────────┘    └──────────────────┘         │
│                                                         │
│  ┌──────────────────┐    ┌──────────────────┐         │
│  │                  │    │                  │         │
│  │ [Green Gradient] │    │ [Purple Gradient]│         │
│  │                  │    │                  │         │
│  │     Forest       │    │  Purple Dream    │         │
│  └──────────────────┘    └──────────────────┘         │
│                                                         │
│  ┌──────────────────┐    ┌──────────────────┐         │
│  │                  │    │                  │         │
│  │  [Blue Gradient] │    │   [Dark Gray]    │         │
│  │                  │    │                  │         │
│  │      Ocean       │    │    Dark Pro      │         │
│  └──────────────────┘    └──────────────────┘         │
│                                                         │
│  ┌──────────────────┐    ┌──────────────────┐         │
│  │                  │    │                  │         │
│  │   [Off White]    │    │  [Grid Pattern]  │         │
│  │                  │    │                  │         │
│  │   Clean White    │    │    Tech Grid     │         │
│  └──────────────────┘    └──────────────────┘         │
│                                                         │
│  ┌──────────────────┐    ┌──────────────────┐         │
│  │                  │    │                  │         │
│  │[Orange Gradient] │    │  [Gray Gradient] │         │
│  │                  │    │                  │         │
│  │      Warm        │    │  Minimal Gray    │         │
│  └──────────────────┘    └──────────────────┘         │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                                                         │
│              [OG Image Preview]                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Template Card States

### Default (Not Selected)

```
┌──────────────────┐
│                  │
│  [Template Img]  │
│                  │
│  Template Name   │
└──────────────────┘
Gray border
```

### Hover

```
┌──────────────────┐
│                  │
│  [Template Img]  │
│   [Gradient]     │
│  Template Name   │
└──────────────────┘
Blue border
Gradient overlay
```

### Selected

```
┌──────────────────┐
│              ✓   │ ← Blue checkmark
│  [Template Img]  │
│                  │
│  Template Name   │
└──────────────────┘
Blue border + ring
```

## Interaction Flow

### Step 1: Initial State

```
User sees:
- Auto-generate checkbox (unchecked)
- No template selector visible
- Featured image upload area
```

### Step 2: Enable Auto-Generate (No Featured Image)

```
User checks auto-generate:
✓ Template selector appears
✓ Shows "Template: Modern Blue"
✓ Collapsed by default
✓ OG image generates with Modern Blue
```

### Step 3: Expand Template Selector

```
User clicks template button:
✓ Dropdown expands
✓ Shows 10 templates in 2-column grid
✓ Modern Blue has checkmark
✓ All templates show thumbnails
```

### Step 4: Select New Template

```
User clicks "Sunset":
✓ Checkmark moves to Sunset
✓ Sunset gets blue border + ring
✓ Dropdown closes
✓ OG image regenerates
✓ Info shows "Using template: Sunset"
```

### Step 5: With Featured Image

```
User uploads featured image:
✓ Template selector hides
✓ Featured image used as background
✓ Info shows "using featured image"
```

## Color Scheme

### Template Cards

- **Background**: White
- **Border (default)**: `#E5E7EB` (gray-200)
- **Border (hover)**: `#60A5FA` (blue-400)
- **Border (selected)**: `#2563EB` (blue-600)
- **Ring (selected)**: `#BFDBFE` (blue-200)
- **Checkmark BG**: `#2563EB` (blue-600)
- **Checkmark Icon**: White

### Container

- **Background**: `#F9FAFB` (gray-50)
- **Border**: `#E5E7EB` (gray-200)
- **Text**: `#374151` (gray-700)

### Button

- **Background**: `#F9FAFB` (gray-50)
- **Hover**: `#F3F4F6` (gray-100)
- **Text**: `#374151` (gray-700)
- **Icon**: `#6B7280` (gray-500)

## Responsive Design

### Mobile (< 640px)

```
┌─────────────────────┐
│ Template: Modern ▼  │
└─────────────────────┘

┌─────────────────────┐
│ ┌────────┐┌────────┐│
│ │Template││Template││
│ │   1    ││   2    ││
│ └────────┘└────────┘│
│ ┌────────┐┌────────┐│
│ │Template││Template││
│ │   3    ││   4    ││
│ └────────┘└────────┘│
│       ...            │
└─────────────────────┘
```

### Tablet (640px - 1024px)

```
┌───────────────────────────────┐
│ Template: Modern Blue      ▼  │
└───────────────────────────────┘

┌───────────────────────────────┐
│ ┌──────────┐  ┌──────────┐   │
│ │ Template │  │ Template │   │
│ │    1     │  │    2     │   │
│ └──────────┘  └──────────┘   │
│ ┌──────────┐  ┌──────────┐   │
│ │ Template │  │ Template │   │
│ │    3     │  │    4     │   │
│ └──────────┘  └──────────┘   │
│           ...                  │
└───────────────────────────────┘
```

### Desktop (> 1024px)

```
┌─────────────────────────────────────────┐
│ Template: Modern Blue                ▼  │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ ┌──────────┐  ┌──────────┐             │
│ │ Template │  │ Template │             │
│ │    1     │  │    2     │             │
│ └──────────┘  └──────────┘             │
│ ┌──────────┐  ┌──────────┐             │
│ │ Template │  │ Template │             │
│ │    3     │  │    4     │             │
│ └──────────┘  └──────────┘             │
│              ...                         │
└─────────────────────────────────────────┘
```

## Animation & Transitions

### Dropdown Expand/Collapse

- **Duration**: 200ms
- **Easing**: ease-in-out
- **Property**: max-height, opacity

### Template Card Hover

- **Duration**: 150ms
- **Easing**: ease-in-out
- **Properties**: border-color, opacity

### Checkmark Appear

- **Duration**: 200ms
- **Easing**: ease-out
- **Effect**: Scale from 0 to 1

### Arrow Rotation

- **Duration**: 200ms
- **Easing**: ease-in-out
- **Rotation**: 0deg → 180deg

## Loading States

### Loading Templates

```
┌─────────────────────────────────────────┐
│ Template: Modern Blue                ▼  │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│                                         │
│              ⟳ Loading...               │
│                                         │
└─────────────────────────────────────────┘
```

### Generating OG Image

```
┌─────────────────────────────────────────┐
│ ⟳ Generating OG image...                │
└─────────────────────────────────────────┘
```

## Info Display

### With Template

```
┌─────────────────────────────────────────┐
│ ℹ Auto-generated OG images use your     │
│   post's featured image or a template   │
│   with title, category, and author.     │
│                                         │
│   Using template: Modern Blue           │
└─────────────────────────────────────────┘
```

### With Featured Image

```
┌─────────────────────────────────────────┐
│ ℹ Auto-generated OG images use your     │
│   post's featured image or a template   │
│   with title, category, and author.     │
└─────────────────────────────────────────┘
```

## Accessibility Features

- ✅ Keyboard navigation (Tab, Enter, Space)
- ✅ Screen reader labels
- ✅ Focus indicators
- ✅ ARIA expanded/collapsed states
- ✅ Alt text on template images
- ✅ Color contrast WCAG AA compliant

## User Experience

### Positive Feedback

- ✅ Visual checkmark on selection
- ✅ Blue highlight on selected template
- ✅ Smooth animations
- ✅ Immediate preview update
- ✅ Clear template names

### Error Prevention

- ✅ Default template always available
- ✅ Graceful fallback if templates don't load
- ✅ Clear visual states
- ✅ Disabled state during generation

### Efficiency

- ✅ One-click template selection
- ✅ Auto-close after selection
- ✅ Cached templates (no re-fetch)
- ✅ Fast preview updates

---

**This UI provides a professional, intuitive way for users to select OG image templates!** 🎨
