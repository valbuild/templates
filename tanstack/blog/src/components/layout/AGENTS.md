# Layout: the header and footer of every page

The header and footer are content, so an editor changes the menu, the logo and the footer's links in the Studio. Code changes how they look.

## Where things are

- Content: `src/content/header.val.ts` (menu, logo, button, announcement bar, centred or not, sticky or not) and `src/content/footer.val.ts` (tagline, link columns, social links, contact details, copyright, legal links). The site's name is `src/content/site.val.ts`.
- Schemas: `siteHeader.val.ts` and `siteFooter.val.ts`, here. Links in both are `linkSchema` (`src/components/atoms/link.val.ts`); the menu adds a `group` (a dropdown, one level deep); the button is `linkButtonSchema`.
- Components: `SiteHeader.tsx` (with `SiteLogo.tsx`, and `MainMenu.tsx` for the menu on wide screens and on phones) and `SiteFooter.tsx` (with `SocialIcon.tsx`). They take the content as props. `src/components/Header.tsx` and `Footer.tsx` read it and render them: those two are the framework's, the rest is the same in every template.
- `views.val.ts`: `headerView` and `footerView`, the rows on each page's screen in the Studio that lead to the header and footer.

## Rules

- **Every page shows the header and footer in the Studio.** A page's schema starts with `header: headerView` and ends with `footer: footerView`, and each page's content has `header: { view: "/src/content/header.val.ts" }` and `footer: { view: "/src/content/footer.val.ts" }`. The Studio writes both into a page it creates. A new page module copied from another gets them with the copy.
- **A link to a page of an optional feature sits in that feature's region** (`// val:blog:start` … `// val:blog:end`) in the content, so removing the feature removes the link, and validation never sees a link to a page that is gone.
- **The footer has two layouts, chosen by its content**: one row when it has no columns and no tagline, the full one otherwise. There is no setting for it.
- **The dark-mode logo** shows exactly when the page is dark: `SiteLogo` takes the theme's `mode` and follows a visitor's light/dark switch.
- `MainMenu.tsx` is a client component (`"use client"`): its dropdowns and the phone menu have state. It reads the current path through `useCurrentPath` from `src/framework.tsx`, and closes on a new page by remembering the path it opened on.
- Colours are tokens (`bg-bg`, `text-fg-muted`, `border-border`, `bg-raised`), the announcement bar is the `brand` surface and the footer the `muted` one, like any section.

## Common changes

- **A field in the header or footer**: the schema here (`.nullable()` unless both templates' content gets a value), then the content in `src/content/`, then the component.
- **A social platform**: its name in `SOCIAL_PLATFORMS` (`siteFooter.val.ts`), its label in `SOCIAL_LABEL` and its icon's path (a 24×24, single-colour SVG path) in `PATH`, both in `SocialIcon.tsx`.
- **A link in the header's own colour or size**: `ITEM`, `IDLE` and `ACTIVE` at the top of `MainMenu.tsx`.
