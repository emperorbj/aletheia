# ✝️ Apologia — Frontend Design & UX Document
### Expo React Native · Apologetics Platform · Modern Mobile UI
**Version 1.0 — Design Specification for Frontend Developer**

---

## 📋 Table of Contents

1. [Product Overview & Design Vision](#1-product-overview--design-vision)
2. [Design System & Tokens](#2-design-system--tokens)
3. [Dependencies & Installation](#3-dependencies--installation)
4. [App Architecture & Navigation](#4-app-architecture--navigation)
5. [Screen-by-Screen Design Specs](#5-screen-by-screen-design-specs)
   - 5.1 Splash Screen
   - 5.2 Onboarding Screen
   - 5.3 Signup Bottom Sheet
   - 5.4 Login Bottom Sheet
   - 5.5 Home Screen
   - 5.6 Videos Screen
   - 5.7 Video Player Screen
   - 5.8 Ebooks Screen
   - 5.9 Ebook Detail Screen
   - 5.10 Ebook Download Bottom Sheet
   - 5.11 AI Apologist Screen
   - 5.12 Profile Screen
6. [Component Library](#6-component-library)
7. [API Integration Guide](#7-api-integration-guide)
8. [Auth & Token Management](#8-auth--token-management)
9. [Animations & Micro-interactions](#9-animations--micro-interactions)
10. [Permissions Checklist](#10-permissions-checklist)

---

## 1. Product Overview & Design Vision

**App Name:** Apologia *(or your brand name)*
**Platform:** iOS + Android via Expo React Native
**Purpose:** A beautiful, knowledge-rich platform for Christian apologetics — defending the faith through curated video content, downloadable ebooks, and an AI assistant.

### Four Core Pillars

| Pillar | Feature | Auth Required |
|---|---|---|
| 🎬 **Videos** | Browse & watch apologetics content | No (browse), Yes (watch) |
| 📚 **Ebooks** | Browse & download books | Yes (download) |
| 🤖 **AI Apologist** | Ask faith & reason questions | Yes |
| 👤 **Profile** | Download history + watch history | Yes |

**API Base:** Your backend handles all ebook/video fetching and AI proxying.

### Aesthetic Direction

> **"Sacred Modernism"** — a light-mode app that feels like a beautifully printed theological journal married with a modern media platform. Think: cream whites, deep navy, warm ink tones, generous whitespace, editorial typography. Clean, trustworthy, intellectually serious. The opposite of flashy — yet deeply memorable.

This is a **light theme** app (distinguishing it completely from the LegalNaija dark theme).

---

## 2. Design System & Tokens

### 2.1 Color Palette

```js
// theme/colors.js
export const colors = {
  // Brand
  primary:          '#1B2E4B',   // Deep navy — authority, depth
  primaryLight:     '#2D4A73',   // Lighter navy — pressed states
  accent:           '#C4873A',   // Warm amber — warmth, light
  accentLight:      '#F5E6D0',   // Pale amber — highlights, tags

  // Surfaces
  background:       '#FAFAF7',   // Warm off-white — main bg
  surface:          '#FFFFFF',   // Card backgrounds
  surfaceAlt:       '#F2F0EB',   // Subtle alternate bg
  border:           '#E8E4DC',   // Dividers, card borders

  // Text
  textPrimary:      '#1A1A1A',   // Main text
  textSecondary:    '#5C5C52',   // Subtitles, captions
  textMuted:        '#A09B90',   // Placeholders, hints

  // AI Chat
  bubbleUser:       '#1B2E4B',   // User bubble bg
  bubbleUserText:   '#FFFFFF',
  bubbleAI:         '#FFFFFF',   // AI bubble bg
  bubbleAIText:     '#1A1A1A',

  // Status
  success:          '#2E7D32',
  error:            '#C62828',
  warning:          '#E65100',

  // Overlays
  overlay:          'rgba(27, 46, 75, 0.6)',
  scrim:            'rgba(0, 0, 0, 0.4)',
};
```











### 2.4 Shadows

```js
export const shadows = {
  card: {
    shadowColor: '#1B2E4B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#1B2E4B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 8,
  },
};
```

### 2.5 Decorative Elements

The "sacred modernism" aesthetic uses these repeated motifs:
- **Thin horizontal rules** (`1px`, `#E8E4DC`) as section dividers
- **Small cross/plus symbol** (`+`) in navy as decorative punctuation
- **Serif numerals** (Playfair) for counts, episode numbers
- **Amber left-border accent** on featured cards (`3px solid #C4873A`)
- **Light grain texture overlay** on hero sections (via semi-transparent SVG noise pattern)



### 4.3 Bottom Tab Bar Design

```
Background: #FFFFFF
Border top: 1px solid #E8E4DC
Height: 60px + safe area

Tab items:
  🏠 Home       Icon: Ionicons "home-outline"      Active: "home"
  🎬 Videos     Icon: Ionicons "play-circle-outline" Active: "play-circle"
  📚 Books      Icon: MaterialCommunityIcons "book-open-outline" Active: "book-open"
  🤖 Ask AI     Icon: MaterialCommunityIcons "head-question-outline" Active: "head-question"
  👤 Profile    Icon: Ionicons "person-outline"    Active: "person"

Active color:  #1B2E4B
Inactive color: #A09B90
Label style: Lato Bold 10px
Active tab has a 2px top border accent in #C4873A (thin top bar, not underline)
```

---

## 5. Screen-by-Screen Design Specs

---

### 5.1 Splash Screen

```
Background: #1B2E4B (deep navy — full screen)
Center:
  - App icon: open book with cross motif, white/amber, 72x72
  - "APOLOGIA" Playfair Display Bold 24px, #FAFAF7, letter-spacing 5
  - Below (6px): thin horizontal rule 40px wide, #C4873A
  - Below (8px): "Defending the Faith" Lato Italic 13px, #A09B90

Animation:
  - Icon + text fade in over 700ms, with subtle translate-up (8px → 0)
  - Hold 1.2s then transition to Onboarding or Home
```

---

### 5.2 Onboarding Screen

**Shown to:** unauthenticated users.

```
StatusBar: light-content
Background: #1B2E4B

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HERO IMAGE AREA (top 55% of screen)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Full-width background image: a beautiful photo of open ancient books,
candlelight or a cross silhouette (use a local bundled asset).

LinearGradient overlay (bottom of image only):
  transparent → #1B2E4B (last 40% of image height)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONTENT (bottom 45%, background: #1B2E4B)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Padding: 0 28px
Align: left

Small label above heading:
  "· APOLOGETICS PLATFORM ·" (label style, #C4873A)

Heading (Playfair Bold 32px, #FAFAF7, lineHeight 42):
  "Every Question
  Deserves an
  Answer."

Body (Lato 15px, #A09B90, lineHeight 24, marginTop 12):
  "Videos, books, and an AI assistant — all built to help you defend what you believe."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
BUTTONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MarginTop: 32px
Gap: 12px

[Get Started]
  Background: #C4873A
  Height: 54px, border-radius: 10px
  Text: Lato Bold 16px, #FFFFFF
  → opens SignupBottomSheet

[I already have an account]
  Background: transparent
  Border: 1px solid rgba(255,255,255,0.2)
  Height: 54px, border-radius: 10px
  Text: Lato Regular 15px, #FAFAF7
  → opens LoginBottomSheet

Bottom: "By continuing you agree to our Terms & Privacy Policy"
Lato 11px, #5C5C52, center, marginTop 20
```

---

### 5.3 Signup Bottom Sheet

**Component:** `SignupSheet.jsx` using `@gorhom/bottom-sheet`

```
BottomSheet config:
  snapPoints: ['70%']
  backgroundStyle: { backgroundColor: '#FAFAF7', borderRadius: 28 }
  handleIndicatorStyle: { backgroundColor: '#E8E4DC', width: 44 }
  enablePanDownToClose: true
  backdropComponent: custom (scrim rgba(0,0,0,0.5))

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HEADER (padding 24px horizontal, 20px top)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"Create Account" (Playfair Bold 22px, #1B2E4B)
"Join the Apologia community." (Lato 14px, #5C5C52, marginTop 4)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FORM FIELDS (margin 24px horizontal, gap 14px)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Each input field:
  Label above: Lato Bold 12px, #1B2E4B, marginBottom 6, letter-spacing 0.5
  Input container:
    Background: #FFFFFF
    Border: 1.5px solid #E8E4DC → focused: 1.5px solid #1B2E4B
    Border-radius: 10px
    Height: 52px
    Padding: 0 16px
    Left icon: Ionicons 18px, #A09B90
    Text: Lato Regular 15px, #1A1A1A
    Placeholder: #A09B90

Field 1: Username
  Icon: Ionicons "person-outline"
  Placeholder: "Choose a username"
  autoCapitalize: none
  API field: username

Field 2: Email Address
  Icon: Ionicons "mail-outline"
  Placeholder: "your@email.com"
  keyboardType: email-address
  API field: email

Field 3: Password
  Icon: Ionicons "lock-closed-outline"
  Placeholder: "Create a password"
  secureTextEntry: true
  Right: eye toggle icon (show/hide)
  API field: password

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ERROR STATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
If API returns 409 or validation fails:
  Small inline error below affected field:
    Ionicons "alert-circle" 13px #C62828 + error text Lato 12px #C62828

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SUBMIT BUTTON
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Margin: 24px horizontal, marginTop 24px
Background: #1B2E4B
Height: 54px, border-radius: 10px
Text: Lato Bold 16px, #FFFFFF "Create Account"
Loading state: ActivityIndicator white (replace text)
→ POST /api/auth/signup
→ On 201: auto-login → close sheet → navigate to MainTabs
→ On 409: show error inline

BELOW BUTTON:
"Already have an account? " + [Sign in] (Lato Bold, #C4873A, onPress → close this, open LoginSheet)
Center-aligned, marginTop 16px
```

---

### 5.4 Login Bottom Sheet

**Component:** `LoginSheet.jsx`

```
BottomSheet config:
  snapPoints: ['52%']
  Same backgroundStyle and handleStyle as Signup

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HEADER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"Welcome Back" (Playfair Bold 22px, #1B2E4B)
"Sign in to continue." (Lato 14px, #5C5C52)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FORM (same input style as Signup)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Field 1: Email (icon: "mail-outline")
Field 2: Password (icon: "lock-closed-outline", eye toggle)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ERROR STATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
If 400: Full-width error banner below fields:
  Background: rgba(198,40,40,0.08), border: 1px solid rgba(198,40,40,0.2), radius 8px, padding 10px 14px
  "Invalid email or password." Lato 13px, #C62828

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SUBMIT BUTTON
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"Sign In" → POST /api/auth/login
On 200: store token → close sheet → navigate to MainTabs

BELOW:
"Don't have an account? " + [Sign up] → switches to SignupSheet
```

**Token Storage:**
```js
// On login success, response contains token (JWT)
// Store in AsyncStorage under key 'apologia_token'
// Attach to all subsequent requests as: Authorization: Bearer {token}
```

---

### 5.5 Home Screen

**Purpose:** Editorial magazine-style landing. Featured content, categories, quick access.

```
StatusBar: dark-content
Background: #FAFAF7
ScrollView (no scroll indicator)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TOP HEADER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Padding: 20px horizontal, 16px top (+ safe area)
Row (space-between, align center):

LEFT:
  Small cross symbol "✛" Playfair 13px, #C4873A, marginBottom 2
  "APOLOGIA" Lato Bold 16px, #1B2E4B, letter-spacing 3

RIGHT:
  If NOT authenticated: [Sign In] text button (Lato Bold 14px, #C4873A) → opens LoginSheet
  If authenticated: Avatar circle (32px, #1B2E4B bg, initials white Lato Bold 13px) → goes to Profile

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HERO QUOTE SECTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Margin: 16px horizontal, 20px top
Background: #1B2E4B
Border-radius: 20px
Padding: 28px 24px
Overflow: hidden

Decorative: large faint "?" or cross in Playfair 240px, #FFFFFF, opacity 0.04, absolute top-right

Content:
  Label: "VERSE OF REFLECTION" (label style, #C4873A)
  Quote (Playfair Italic 18px, #FAFAF7, lineHeight 28, marginTop 10):
    "Always be prepared to give an answer to everyone who asks you to give the reason for the hope that you have."
  Attribution (Lato 12px, #A09B90, marginTop 10):
    "— 1 Peter 3:15"

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION: FEATURED VIDEOS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MarginTop: 28px
Row (space-between, align center, padding horizontal 16px):
  "FEATURED VIDEOS" (label style, #1B2E4B)
  "See all →" (Lato Bold 13px, #C4873A) → navigates to VideosScreen

ScrollView horizontal, paddingLeft 16px, gap 12px
→ VideoCardHorizontal components (see Section 6)
Fetch: GET /api/videos?latest=new&limit=6

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION: BROWSE BOOKS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MarginTop: 28px
Row (header same style as above):
  "APOLOGETICS BOOKS" + "See all →" → EbooksScreen

ScrollView horizontal, paddingLeft 16px, gap 12px
→ BookCardHorizontal (compact) components
Fetch: GET /api/ebooks/subject/apologetics?limit=6&offset=0

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AI ASSISTANT BANNER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Margin: 16px horizontal, 28px top
Background: #F5E6D0 (pale amber)
Border-left: 4px solid #C4873A
Border-radius: 14px
Padding: 18px 16px

Row (space-between, align center):
  LEFT:
    Label: "AI APOLOGIST" (label style, #C4873A)
    Text: "Have a tough question? Ask our AI." (Playfair Semi 15px, #1B2E4B, marginTop 4)
  RIGHT:
    Circle button: 44px, #1B2E4B bg
    Icon: MaterialCommunityIcons "head-question" white 22px
    → navigates to AIApologistScreen

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION: VIDEO CATEGORIES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MarginTop: 28px, paddingHorizontal 16px

Label: "BROWSE BY TOPIC" (label style, #1B2E4B)
ScrollView horizontal (marginTop 12):
  Category chips (each):
    Background: #FFFFFF
    Border: 1px solid #E8E4DC
    Radius: 8px
    Padding: 10px 16px
    Text: Lato Bold 13px, #1B2E4B
    → selected: bg #1B2E4B, text #FFFFFF

Categories (from your video API categories field):
  "All", "Existence of God", "Bible Reliability", "Science & Faith",
  "Islam", "Atheism", "Resurrection", "Jesus", "Evolution"

Bottom padding: 100px
```

---

### 5.6 Videos Screen

**Route:** Tab → Videos
**Full browseable video library with search and category filter.**

```
Background: #FAFAF7
StatusBar: dark-content

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HEADER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Padding: 20px horizontal, 16px top (+ safe area)
"Videos" (Playfair Bold 26px, #1B2E4B)
"Explore apologetics content" (Lato 13px, #A09B90, marginTop 2)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SEARCH BAR
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Margin: 16px horizontal, 12px top
Background: #FFFFFF
Border: 1.5px solid #E8E4DC → focused: #1B2E4B
Border-radius: 10px
Height: 48px
Left: Ionicons "search" 18px, #A09B90
Placeholder: "Search videos..." Lato 14px
→ debounced 400ms → GET /api/videos?search={query}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SORT ROW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Margin: 16px horizontal, 12px top
Two pill buttons side by side:
  [Newest First] ← default active state
  [Oldest First]
  Active: #1B2E4B bg, #FFFFFF text
  Inactive: #FFFFFF bg, #5C5C52 text, border #E8E4DC
  → toggle sets latest='new' or 'old'

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RESULTS COUNT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"24 videos" (Lato 13px, #A09B90, padding 16px, marginTop 4)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VIDEO LIST (FlatList, vertical)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
→ VideoCard (full-width) components
Pagination: load more on scroll end (page + 1)

SKELETON LOADING:
  3 VideoCard-shaped placeholders with shimmer effect
  (animated gradient from #E8E4DC to #F2F0EB)

EMPTY STATE:
  Center: Ionicons "film-outline" 52px, #E8E4DC
  "No videos found" Playfair Semi 17px, #5C5C52
  "Try a different search term" Lato 13px, #A09B90

Bottom padding: 80px
```

---

### 5.7 Video Player Screen

**Route params:** `{ video: VideoObject }`

```
StatusBar: hidden (immersive)
Background: #000000

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VIDEO PLAYER (top ~35–40% of screen)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
expo-video VideoView, width: '100%', aspectRatio: 16/9
Controls: native player controls enabled
Overlay top-left: [← back] circle button (36px, rgba(0,0,0,0.6)) — absolute positioned

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONTENT AREA (ScrollView below player)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Background: #FAFAF7, border-radius top 20px (curved sheet appearance)
Padding: 20px horizontal

VIDEO TITLE (Playfair Bold 20px, #1B2E4B, marginTop 20px)
Category chip (Tag component, marginTop 8)
Date + Duration row (Lato 12px, #A09B90, marginTop 6)

Thin divider (1px, #E8E4DC, marginVertical 16)

DESCRIPTION heading: "ABOUT THIS VIDEO" (label style, #A09B90)
Description text (Lato 14px, #5C5C52, lineHeight 22, marginTop 8)

Thin divider

"YOU MIGHT ALSO LIKE" (label style, #1B2E4B, marginTop 16)
Horizontal scroll of 3 VideoCardHorizontal (compact) items
→ fetch /api/videos?category={same category}&limit=4

Bottom padding: 40px + safe area
```

**Auth gate for video watching:**
```js
// If user taps play and is not authenticated:
// Pause video → show LoginBottomSheet with message:
// "Sign in to watch this video"
// On successful login → resume playback
```

---

### 5.8 Ebooks Screen

**Route:** Tab → Books

```
Background: #FAFAF7
StatusBar: dark-content

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HEADER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"Library" (Playfair Bold 26px, #1B2E4B)
"Apologetics books & resources" (Lato 13px, #A09B90)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SEARCH BAR (same style as Videos)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Placeholder: "Search by title or author..."
→ GET /api/ebooks/search?q={query}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VIEW TOGGLE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Top-right of results section:
  Two small icon buttons:
    Ionicons "grid-outline" → Grid view (2 columns)
    Ionicons "list-outline"  → List view (full width)
  Active icon: #1B2E4B, inactive: #A09B90

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FEATURED BOOK (Top banner — first result from API)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Margin: 16px horizontal, marginTop 16
Background: gradient #1B2E4B → #2D4A73
Border-radius: 16px
Padding: 20px
Height: 120px

Row (align center):
  Book cover: 72x96px, border-radius 6px, shadow
  Right content:
    "FEATURED BOOK" (label style, #C4873A)
    Title: Playfair Bold 15px, #FAFAF7 (truncated 2 lines)
    Author: Lato 12px, #A09B90, marginTop 4
    [Download] small button (amber, 28px height) → opens EbookDownloadSheet

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
BOOK GRID / LIST (FlatList)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Default: GET /api/ebooks/subject/apologetics?limit=20&offset=0
Search active: GET /api/ebooks/search?q={query}&page={page}

Grid mode: numColumns=2, BookCard (compact)
List mode: BookCard (full width)

EMPTY STATE:
  MaterialCommunityIcons "book-open-page-variant-outline" 52px, #E8E4DC
  "No books found" Playfair Semi 17px, #5C5C52

Bottom padding: 80px
```

---

### 5.9 Ebook Detail Screen

**Route params:** `{ workId: string }`
**API:** `GET /api/ebooks/work/{workId}`

```
Background: #FAFAF7
StatusBar: dark-content

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HERO SECTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Background: #1B2E4B
Padding: 24px, paddingTop: 60px (+ safe area)

Row (centered):
  Book cover image: 110x148px, border-radius 8px, shadow
  
Below cover (center aligned):
  Title: Playfair Bold 20px, #FAFAF7, lineHeight 28, textAlign center
  Author: Lato 14px, #C4873A, marginTop 8
  
  Row of info chips (center, marginTop 12, gap 8):
    "First published: {year}" chip (muted style)
    "{edition count} editions" chip (muted style)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
BACK BUTTON (absolute top-left)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
36px circle, rgba(255,255,255,0.15) bg, Ionicons "arrow-back" white 20px

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONTENT BODY (ScrollView, curved top)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Background: #FAFAF7, border-radius top 24px, marginTop -20px (overlaps hero)
Padding: 24px

DOWNLOAD BUTTON (Primary CTA)
  Full width
  Background: #C4873A
  Height: 54px, border-radius: 10px
  Left icon: Ionicons "download-outline" white 20px
  Text: Lato Bold 16px, #FFFFFF "Download This Book"
  → If not authenticated → opens LoginSheet with message "Sign in to download"
  → If authenticated → opens EbookDownloadSheet

Thin divider, marginVertical 20

SECTION: "ABOUT THIS BOOK"
  Label: "ABOUT" (label style, #A09B90)
  Description text: Lato 15px, #5C5C52, lineHeight 24, marginTop 10
  "Read more" expandable (if > 150 chars)

SECTION: "SUBJECTS"
  Label: "SUBJECTS" (label style, #A09B90), marginTop 20
  Wrap row of Tag components for subjects array

SECTION: "AVAILABLE EDITIONS"
  Label: "EDITIONS" (label style, #A09B90), marginTop 20
  List of edition rows:
    Each: cover thumbnail (40x54px) + edition title + year + small [Get] button
    Border-bottom: 1px #E8E4DC
    → [Get] opens EbookDownloadSheet for that editionId

Bottom padding: 40px
```

---

### 5.10 Ebook Download Bottom Sheet

**Component:** `EbookDownloadSheet.jsx` using `@gorhom/bottom-sheet`
**Triggered:** From EbookDetailScreen and BookCard Download buttons.

```
BottomSheet config:
  snapPoints: ['55%']
  backgroundStyle: { backgroundColor: '#FAFAF7', borderRadius: 28 }
  handleIndicatorStyle: { backgroundColor: '#E8E4DC', width: 44 }
  enablePanDownToClose: true

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HEADER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Row (align start), padding 20px:
  Book cover thumbnail: 52x70px, border-radius 6px
  Right column:
    "Download Book" (Playfair Bold 18px, #1B2E4B)
    Book title (Lato 13px, #5C5C52, 2 lines max, marginTop 4)
    Author (Lato 12px, #A09B90)

Thin divider

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FORMAT OPTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Label: "CHOOSE FORMAT" (label style, #A09B90, padding 16px)

→ Fetch: GET /api/ebooks/download/{identifier}
  Response provides PDF and EPUB download links.

Each format row (pressable):
  Padding: 16px 20px
  Left: format icon
    PDF: MaterialCommunityIcons "file-pdf-box" 32px, #C62828
    EPUB: MaterialCommunityIcons "book-open" 32px, #1B2E4B
  Center:
    Format name: Lato Bold 15px, #1A1A1A ("PDF" or "EPUB")
    File size or "Best for e-readers" / "Universal" (Lato 12px, #A09B90)
  Right: Ionicons "download-outline" 20px, #C4873A
  Border-bottom: 1px #E8E4DC

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DOWNLOAD PROGRESS (shown after format selected)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Replaces the format list:
  Animated: fade out list → fade in progress view

Progress view:
  File name (Lato Bold 15px, #1A1A1A, center)
  Custom progress bar:
    Track: #E8E4DC, height 6px, radius 3px
    Fill: #C4873A → animated width from 0% to 100%
  Percentage text: Playfair Bold 32px, #1B2E4B (e.g. "67%"), center
  "Downloading..." Lato 13px, #A09B90, center

On completion:
  Checkmark animation (Ionicons "checkmark-circle" #2E7D32, 48px, scale in)
  "Download Complete!" Playfair Semi 18px, #1B2E4B
  Two buttons:
    [Open File]  (expo-sharing) — amber filled
    [Done]       (close sheet) — outlined

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DOWNLOAD LOGIC
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Use expo-file-system:
  FileSystem.downloadAsync(url, localUri, { ... })
  with progressCallback to update progress state

After success:
  POST /api/auth/profile/downloads with { archiveIdentifier, title, workId, author }
  (records download in user profile)
```

**Download hook:**
```js
// hooks/useDownload.js
import * as FileSystem from 'expo-file-system';

export function useDownload() {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | downloading | done | error

  const download = async ({ url, fileName, onComplete }) => {
    setStatus('downloading');
    setProgress(0);
    const localUri = FileSystem.documentDirectory + fileName;
    const callback = ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
      setProgress(totalBytesWritten / totalBytesExpectedToWrite);
    };
    const downloadResumable = FileSystem.createDownloadResumable(url, localUri, {}, callback);
    try {
      const { uri } = await downloadResumable.downloadAsync();
      setStatus('done');
      onComplete?.(uri);
    } catch (e) {
      setStatus('error');
    }
  };

  return { download, progress, status };
}
```

---

### 5.11 AI Apologist Screen

**Route:** Tab → Ask AI
**Auth required:** Yes. If not authenticated, show login prompt instead of chat UI.

```
Background: #FAFAF7
StatusBar: dark-content

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HEADER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Padding: 20px horizontal, 16px top (+ safe area)
Row (space-between):
  LEFT:
    "AI Apologist" (Playfair Bold 22px, #1B2E4B)
    "Ask anything about faith & reason" (Lato 12px, #A09B90, marginTop 2)
  RIGHT:
    [Clear chat] text button (Lato Bold 13px, #C4873A) — clears local conversation

Thin divider (full width, 1px, #E8E4DC)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EMPTY STATE (no messages yet)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Center of screen (absolute or flex-center):
  Icon: MaterialCommunityIcons "head-question-outline" 56px, #E8E4DC
  "What's on your mind?" (Playfair Bold 20px, #1B2E4B, marginTop 16, textAlign center)
  "Ask about the existence of God, the reliability of the Bible, evolution, or any challenge to faith." (Lato 14px, #A09B90, textAlign center, lineHeight 22, marginTop 8, paddingHorizontal 32)

SUGGESTED QUESTIONS (below empty state, vertical stack):
  3–4 pill-style suggestion buttons:
    Background: #FFFFFF
    Border: 1px solid #E8E4DC → pressed: border #1B2E4B
    Border-radius: 10px
    Padding: 12px 16px
    Left icon: Ionicons "chatbubble-ellipses-outline" 16px, #C4873A
    Text: Lato 14px, #1B2E4B (left aligned)
    → tap fills input field and submits

  Questions:
    "Does God exist? What's the best evidence?"
    "How do we know the Bible is reliable?"
    "How do Christians respond to the problem of evil?"
    "What is the Kalam Cosmological Argument?"

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CHAT MESSAGES (FlatList — inverted)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FlatList: inverted=true (newest at bottom, auto-scroll)
Padding: 12px horizontal

USER BUBBLE (right-aligned):
  Background: #1B2E4B
  Max-width: 78%
  Border-radius: 18px 18px 4px 18px
  Padding: 12px 14px
  Text: Lato 15px, #FFFFFF, lineHeight 22
  Margin-bottom: 12px, align self: flex-end
  Timestamp: Lato 10px, #A09B90, below right

AI BUBBLE (left-aligned):
  Row:
    Left avatar: 32px circle, #1B2E4B bg, small cross or "A" white Lato Bold
    Bubble:
      Background: #FFFFFF
      Border: 1px solid #E8E4DC
      Max-width: 78%
      Border-radius: 4px 18px 18px 18px
      Padding: 14px 16px
      Text: Lato 15px, #1A1A1A, lineHeight 24
      Bottom right: Ionicons "copy-outline" 16px, #A09B90 (tap to copy response)
  Margin-bottom: 16px, align self: flex-start

TYPING INDICATOR (while API is loading):
  Same as AI bubble but contains 3 animated dots:
    Each dot: 8px circle, #A09B90, bouncing animation with stagger
    Timing: dot 1 → 0ms, dot 2 → 150ms, dot 3 → 300ms, loop

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
INPUT BAR (sticky bottom)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Position: absolute bottom, full width
Background: #FFFFFF
Border-top: 1px solid #E8E4DC
Padding: 12px 16px (+ keyboard avoid + safe area)

Row:
  TextInput (flex 1):
    Background: #F2F0EB
    Border-radius: 22px
    Padding: 10px 16px
    Font: Lato 15px, #1A1A1A
    Placeholder: "Ask a question..." Lato, #A09B90
    Multiline: true, maxHeight: 120px
    ReturnKeyType: "send"

  Send button (44px circle, marginLeft 10):
    Disabled (empty input): #E8E4DC bg, Ionicons "arrow-up" #A09B90
    Enabled: #1B2E4B bg, Ionicons "arrow-up" white
    → onPress: POST /api/ai/apologist { question }

KeyboardAvoidingView: behavior='padding' on iOS, 'height' on Android

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
API CALL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
POST /api/ai/apologist
Body: { "question": "user's message" }
Auth: Bearer token required (show LoginSheet if 401)
Response: AI answer text
Note: stateless MVP — maintain conversation display locally in component state only
```

---

### 5.12 Profile Screen

**Route:** Tab → Profile
**API:** `GET /api/auth/profile`

```
Background: #FAFAF7
StatusBar: dark-content

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HEADER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Background: #1B2E4B
Padding: 32px 24px 28px (+ safe area)

Avatar circle: 72px, #2D4A73 bg, initials Playfair Bold 28px, #FAFAF7
Username: Playfair Bold 20px, #FAFAF7, marginTop 12
Email: Lato 13px, #A09B90, marginTop 4

Stats row (marginTop 20, space-around):
  Each stat:
    Number: Playfair Bold 24px, #C4873A
    Label: Lato 11px, #A09B90, textAlign center, marginTop 2, letter-spacing 1

  "Downloads" | "Videos Watched" | "Questions Asked" (local count)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONTENT (ScrollView, curved top)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Background: #FAFAF7, border-radius top 24px, marginTop -20 (overlap header)

━━ DOWNLOADED BOOKS ━━
Section label: "DOWNLOADED BOOKS" (label style, #A09B90, padding 20px, paddingBottom 10)

From profile API: user.downloads array
Each row:
  Background: #FFFFFF
  Border-bottom: 1px #E8E4DC
  Padding: 14px 20px
  Row: book icon (MaterialCommunityIcons "book" 20px, #C4873A) + title (Lato Semi 14px, #1A1A1A, flex 1) + author (Lato 12px, #A09B90) + Ionicons "chevron-forward" 16px, #E8E4DC

If empty:
  "You haven't downloaded any books yet." (center, Lato 14px, #A09B90, padding 24px)
  [Browse Books] link → navigates to EbooksScreen

━━ RECENTLY WATCHED ━━
Section label: "RECENTLY WATCHED" (label style, #A09B90, padding 20px, paddingBottom 10)

From profile API: user.recentWatched array
Each row: same style as downloads but with video play icon

━━ ACCOUNT ACTIONS ━━
Section (marginTop 20):
  [Sign Out] row:
    Background: #FFFFFF, border-bottom: 1px #E8E4DC, padding 16px 20px
    Row: Ionicons "log-out-outline" 20px, #C62828 + "Sign Out" Lato Bold 15px, #C62828
    → confirm alert → clear token → navigate to Onboarding

Bottom padding: 60px
```

---

## 6. Component Library

### 6.1 VideoCard (Full Width — List)

```
Background: #FFFFFF
Border: 1px solid #E8E4DC
Border-radius: 14px
Overflow: hidden
Margin-bottom: 12px, margin horizontal 16px

Thumbnail section: 16:9 ratio, full width
  Image (video thumbnail)
  Bottom-right duration badge: dark bg, Lato Bold 12px white, padding 3px 7px, radius 4px
  Center play button: 44px circle, rgba(27,46,75,0.85) bg, Ionicons "play" white 18px

Content section: padding 14px
  Category tag (Tag component, marginBottom 6)
  Title: Playfair Semi 16px, #1B2E4B, 2 lines max
  Date: Lato 12px, #A09B90, marginTop 6
```

### 6.2 VideoCardHorizontal (Compact — Horizontal Scroll)

```
Width: 200px
Background: #FFFFFF
Border: 1px solid #E8E4DC
Border-radius: 12px
Overflow: hidden

Thumbnail: 200 × 112px (16:9)
  Play icon overlay (same as above)
  Duration badge

Content: padding 10px
  Title: Playfair Semi 13px, #1B2E4B, 2 lines
  Date: Lato 11px, #A09B90, marginTop 4
```

### 6.3 BookCard (Grid — 2 column)

```
Flex: 1, margin: 6px
Background: #FFFFFF
Border: 1px solid #E8E4DC
Border-radius: 12px
Overflow: hidden

Cover image: full width, aspectRatio 0.7 (portrait book ratio)
  Placeholder if no cover: #F2F0EB bg, MaterialCommunityIcons "book" 32px, #E8E4DC, center

Content: padding 10px
  Title: Playfair Semi 13px, #1B2E4B, 2 lines
  Author: Lato 11px, #A09B90, marginTop 4
  [↓] small icon button, aligned right, #C4873A → opens EbookDownloadSheet
```

### 6.4 BookCardHorizontal (Compact — Horizontal Scroll)

```
Width: 130px
Background: #FFFFFF
Border: 1px solid #E8E4DC
Border-radius: 10px
Overflow: hidden

Cover: 130 × 170px
Content: padding 8px
  Title: Playfair Semi 12px, #1B2E4B, 2 lines
  Author: Lato 10px, #A09B90
```

### 6.5 Input Component

```
Props: label, icon, error, ...TextInputProps

Renders:
  Label (if provided): Lato Bold 12px, #1B2E4B, marginBottom 6
  Container row:
    Left icon (if provided): 18px, #A09B90
    TextInput: Lato 15px, #1A1A1A, flex 1
  Border changes on focus (useRef + onFocus/onBlur)
  Error text below (if error): Lato 12px, #C62828, marginTop 4
```

### 6.6 SkeletonCard

```
Animated shimmer effect:
  Use Reanimated withRepeat(withTiming()) on opacity: 0.4 → 1.0 → 0.4 (1.2s loop)
  Or use LinearGradient sweep from left to right

Shape matching VideoCard or BookCard
Background: #E8E4DC placeholder blocks
```

### 6.7 Tag / Badge

```
Tag (content category chip):
  Background: #F5E6D0, Text: #C4873A, radius 6px, padding 3px 10px, Lato Bold 11px

Badge (status):
  Same radius/padding pattern but:
    verified: bg rgba(46,125,50,0.1), text #2E7D32
    new: bg rgba(196,135,58,0.1), text #C4873A
```

---

## 7. API Integration Guide

### 7.1 Axios Client

```js
// api/client.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'https://your-api-base-url.com'; // replace with real URL

const client = axios.create({ baseURL: BASE_URL, timeout: 15000 });

// Attach token to every request
client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('apologia_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally → clear token → navigate to Onboarding
client.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await AsyncStorage.removeItem('apologia_token');
      // Trigger navigation to Onboarding via your nav ref or Zustand
    }
    return Promise.reject(err);
  }
);

export default client;
```

### 7.2 API Functions

```js
// api/auth.js
export const signup = (body) => client.post('/api/auth/signup', body);
export const login  = (body) => client.post('/api/auth/login', body);
export const getProfile = () => client.get('/api/auth/profile');
export const recordDownload = (body) => client.post('/api/auth/profile/downloads', body);

// api/videos.js
export const getVideos = (params) => client.get('/api/videos', { params });

// api/ebooks.js
export const getApologeticsBooks = (params) =>
  client.get('/api/ebooks/subject/apologetics', { params });
export const searchEbooks = (params) => client.get('/api/ebooks/search', { params });
export const getWork     = (workId)    => client.get(`/api/ebooks/work/${workId}`);
export const getDownloadLinks = (identifier) =>
  client.get(`/api/ebooks/download/${identifier}`);

// api/ai.js
export const askAI = (question) => client.post('/api/ai/apologist', { question });
```

### 7.3 React Query Keys Convention

```js
export const queryKeys = {
  videos:    (params) => ['videos', params],
  ebooks:    (params) => ['ebooks', params],
  work:      (id)     => ['work', id],
  profile:   ()       => ['profile'],
};
```

---

## 8. Auth & Token Management

### 8.1 Zustand Auth Store

```js
// store/authStore.js
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useAuthStore = create((set) => ({
  user:            null,
  token:           null,
  isAuthenticated: false,
  isLoading:       true,

  bootstrap: async () => {
    const token = await AsyncStorage.getItem('apologia_token');
    if (token) set({ token, isAuthenticated: true });
    set({ isLoading: false });
  },

  setAuth: async ({ user, token }) => {
    await AsyncStorage.setItem('apologia_token', token);
    set({ user, token, isAuthenticated: true });
  },

  logout: async () => {
    await AsyncStorage.removeItem('apologia_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
```

### 8.2 Bootstrap on App Launch

```js
// App.jsx
useEffect(() => {
  useAuthStore.getState().bootstrap();
}, []);
```

### 8.3 Sheet Store (Global Sheet Controller)

```js
// store/sheetStore.js
import { create } from 'zustand';

export const useSheetStore = create((set) => ({
  activeSheet: null,  // 'signup' | 'login' | 'download'
  downloadContext: null, // { identifier, title, workId, author, coverUrl }
  openSignup:   () => set({ activeSheet: 'signup' }),
  openLogin:    () => set({ activeSheet: 'login' }),
  openDownload: (ctx) => set({ activeSheet: 'download', downloadContext: ctx }),
  closeSheet:   () => set({ activeSheet: null, downloadContext: null }),
}));
```

Mount all 3 sheets at the **root level** of the app (above the navigator) so they can be triggered from any screen via the store.

---

## 9. Animations & Micro-interactions

All animations via `react-native-reanimated` (v3+):

| Animation | Where | Detail |
|---|---|---|
| Splash fade-in | Splash | opacity 0→1 + translateY 8→0, 700ms ease-out |
| Onboarding slide-up | Onboarding | Content translateY 30→0, 600ms, stagger 100ms |
| Bottom sheet open | All sheets | Gorhom handles snap animation |
| Card press | All cards | scale 1.0→0.97, 120ms spring |
| Skeleton shimmer | Loading states | opacity pulse 0.4→1.0 loop |
| Chat bubble appear | AI screen | scale 0.8→1.0 + fade, 200ms per bubble |
| Typing indicator | AI screen | 3 bouncing dots with 150ms stagger |
| Download progress | Download sheet | Width animated from 0→100% |
| Download complete | Download sheet | Checkmark scale 0→1.2→1.0, spring |
| Tab active indicator | Tab bar | 2px top border slides in (width 0→100%) |
| Section reveals | Home screen | Staggered fade-up on scroll into view |

---

## 10. Permissions Checklist

Add to `app.json`:

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSPhotoLibraryUsageDescription": "Apologia needs access to save downloaded files."
      }
    },
    "android": {
      "permissions": [
        "android.permission.INTERNET",
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.WRITE_EXTERNAL_STORAGE"
      ]
    }
  }
}
```

**Notes:**
- No location or contacts permissions needed for this app.
- expo-file-system saves to `documentDirectory` by default — no storage permission needed on iOS, or on Android API 29+.
- expo-sharing uses the OS share sheet — no extra permissions needed.

---

## Quick Reference: Navigation Map

```
Splash
  └─→ [no token] Onboarding
  │     ├─→ SignupBottomSheet (overlay)
  │     │     └─→ On success → MainTabs
  │     └─→ LoginBottomSheet (overlay)
  │           └─→ On success → MainTabs
  └─→ [has token] MainTabs
        ├─→ Home
        │     ├─→ VideosScreen (See all)
        │     ├─→ EbooksScreen (See all)
        │     └─→ AIApologistScreen
        ├─→ Videos
        │     └─→ VideoPlayerScreen
        │           └─→ [if not auth] LoginBottomSheet
        ├─→ Books
        │     └─→ EbookDetailScreen
        │           └─→ [if not auth] LoginBottomSheet
        │           └─→ [if auth] EbookDownloadSheet
        ├─→ Ask AI
        │     └─→ [if not auth] → shows LoginSheet inline
        └─→ Profile
              └─→ [logout] → Onboarding
```

---

## Dependency Summary (Quick Copy)

```bash
# Navigation
npx expo install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
npx expo install react-native-screens react-native-safe-area-context

# Sheets & Gestures
npx expo install react-native-gesture-handler react-native-reanimated
npx expo install @gorhom/bottom-sheet
npx expo install react-native-modal

# Fonts
npx expo install expo-font @expo-google-fonts/playfair-display @expo-google-fonts/lato

# Icons
npx expo install @expo/vector-icons

# Video
npx expo install expo-video

# Files & Downloads
npx expo install expo-file-system expo-sharing expo-web-browser

# State & Network
npm install zustand
npx expo install @react-native-async-storage/async-storage
npm install axios @tanstack/react-query

# Utilities
npm install dayjs
npx expo install expo-splash-screen
npx expo install @react-native-clipboard/clipboard
```

---

*End of Design Document — Apologia v1.0*
*Prepared for frontend developer handoff.*
