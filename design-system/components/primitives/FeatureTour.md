# Feature tour

The dashboard's feature tour, opened by `?tour=features` on any dashboard URL: an intro dialog, then one `Coachmark` per feature.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/FeatureTour.jsx` (default export `FeatureTour`, `FeatureIntro`, `FEATURE_TOUR`, `useTourMenuOpen`) |
| Used in | Mounted once in `PhotographerDashboard.jsx` |
| Built on | `Dialog` (`lg`), `Carousel`, `Eyebrow`, `Button`, `IconButton`, `Coachmark` |

## Anatomy
Intro: 1. `Dialog` `lg` (880px). 2. ✕ (`IconButton` `ghost` `sm`). 3. `Carousel` of feature cards (photo with an icon disc, name, line). 4. Call-out: `Eyebrow`, title, line, actions. Steps: the shared `Coachmark`.

## API
`FeatureIntro`:

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the dialog. |
| `onStart` | function | | **Start the tour**. |
| `onClose` | function | | ✕, **Explore on my own**, or closing the dialog. |

`FeatureTour` takes no props: it reads the URL.

## Variants
| Part | Look |
|---|---|
| Feature card | Photo at 16:10, `rounded-xl` on `--ui--surface-dash-feature-card-photo` (`surface-2`); a 40px disc 12px in from the top left, `--ui--surface-dash-feature-card-icon` (`surface-1`), 20px icon `--ui--text-dash-feature-card-icon` (`type-0`); name `18-M` `--ui--text-dash-feature-card-title` (`type-0`) 16px under; line `14-R-P` `--ui--text-dash-feature-card-body` (`type-2`) |
| Call-out | `Eyebrow` "New here?"; title `30-M` (`24-M` on phones) `--ui--text-dash-feature-intro-title` (`type-0`); line `14-R-P` `--ui--text-dash-feature-intro-body` (`type-2`); **Start the tour** (`xl`, `Compass`) over **Explore on my own** (`ghost` `xl`) |

## Spacing and layout
From 640px a `1fr / 280px` grid, 32px apart, 24px padding. Below 640px stacked, 24px apart, 20px padding: the call-out first, then the cards, then the actions.

## Responsive behaviour
| Width | Behaviour |
|---|---|
| Phone (< 640) | The `Dialog` is a bottom sheet; actions at the bottom, full width, 48px (`2xl`), **Start the tour** over **Explore on my own** (`outline`). The account-menu steps are left out. |
| Tablet / desktop | Dialog; actions in the call-out. |

## Content
"New here?" · "Take a guided tour" · "A quick walk through your portfolio, website, print store, album designer and account. It takes about a minute, and you can skip it any time." · "Start the tour" · "Explore on my own". Finishing: toast "That’s the tour. Create a gallery when you’re ready".

## Tokens
`--ui--text-dash-feature-intro-title`, `--ui--text-dash-feature-intro-body`, `--ui--surface-dash-feature-card-photo`, `--ui--surface-dash-feature-card-icon`, `--ui--text-dash-feature-card-icon`, `--ui--text-dash-feature-card-title`, `--ui--text-dash-feature-card-body`.

## Known gaps
Storybook shows only the intro: the steps point at the real dashboard sidebar.
