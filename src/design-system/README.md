The look of the Jira clone: near-black surfaces, hairline borders, small Inter text, and colour only where it tells you something.

## Colour means state

- Almost everything is grey. Colour is for a status, a priority, an unread count or a delete.
- `brand` is the logo, unread, critical and deleting. Do not use it for a normal button.
- The main button is light (`text` with `on-color` text). One per page.
- Colour never works alone. StatusMark also fills up, PriorityBars also rise, and both have a word or a label.

## Surfaces

- `shell` is the page behind everything, with the sidebar on it. The page content sits in one `panel` with rounded corners. Cards are `raised`.
- Separate things with a 1 px `line`, or with space. Not with a shadow.
- Shadows are only for what floats: the notifications menu, a dialog, a card being dragged.

## Shape and size

- Buttons, icon buttons and sidebar items are 32 px high, tabs 30 px, login fields and buttons 36 px, rows 44 px, the page header 52 px.
- Corners grow with the thing: `radius-md` for controls, `radius-lg` for cards, `radius-xl` for the panel. Tabs are pills.
- The sidebar is 216 px wide. The dashboard is at most 960 px wide, an issue at most 720 px plus its details.

## Type

- Inter everywhere. Hierarchy comes from weight and grey, not from big sizes.
- Only four sizes matter: 24 for one title per page, 15 for reading, 13 for the interface, 12 for keys and times.
- Left-aligned. No capitals, no wide letter spacing.

## Words

- Sentence case and short: "New issue", "Mark all as read", "No matching issues".
- The button repeats what will happen: "Delete project", not "OK".
- An error says how to fix it. No emoji, no exclamation marks.

## Icons

- Tabler icons, 16 px, in the text colour. The app already has them installed: `@tabler/icons-react`, with `stroke={1.75}`.
- An icon alone needs a label that names the item: "Delete issue 12".

## Keyboard and motion

- Focus is a 2 px `focus` ring on every control. Never remove it.
- Dragging is extra. The button on an issue card moves it without a mouse.
- Only LoadingRows moves, and it stops when the person asks for less motion.

## Using this in the app

- Order: tokens first, then components, then pages. No page gets its own colours or sizes.
- The source of each component is in `components/`, one `.tsx` file each. The styles are in `components.css` and use only tokens.
- `Status` and `Priority` have the same values as the API (`TO_DO`, `CRITICAL`), so an issue from the API can be passed in as it is.
- An `href` prop becomes a `Link` from react-router, so the page does not reload. It must be an address inside the app.
- To see every component at once, run `npm run dev` and open `/design-system`. The page is not part of the built app.
- The people, projects and issues in the previews are made up.
