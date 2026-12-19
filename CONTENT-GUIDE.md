# Adding content in Firebase (Firestore)

Everything is a link. Paste it in the field, the site works out what it is.

## Links that work
| What | Paste this |
|---|---|
| Image | Any direct image link (i.ibb.co/..., your own host, Unsplash). On ibb.co use **Direct link**, not the page link. |
| Google Drive image | Share the file as **Anyone with the link: Viewer**, then paste the normal share link. |
| YouTube video | Any form: watch?v=, youtu.be/, shorts/. Add `?t=90` to start at 90 seconds. Vimeo works too. |
| Document | Drive PDF/Doc/Slides/Sheets link (set to Anyone with the link: Viewer) or a direct .pdf link. Shows as an inline preview with an "Open in a new tab" link. |

## Collections
**portfolio** (the Work page and home page): `ProjectName`, `category`, `description`, `projectLink`, `cta`, `order` (number, lower first, optional), `featured` (true/false), `published` (false hides it), `createdAt`.
Media on a project (all optional, all become the gallery in the project preview):
- `category`: shown as a filter chip on the Work page (admin has a Category field)
- `size`: `standard`, `square`, `landscape`, `tall` or `wide` sets the card shape on the Work page
- `imageImageUrl`: the cover image (keep using this)
- `media`: an array of extra image / Drive links
- `videoUrl`: a YouTube link (or an array of them)
- `docUrl`: a Drive/PDF link (or an array)
Array items can also be maps: `{ url: "...", caption: "Process sketches" }`.

**blog** (the Journal): `title`, `category`, `excerpt`, `content` (HTML), `imageImageUrl`, `media`, `videoUrl`, `docUrl`, `published`, `createdAt`.
Inside `content`, a line that is only a YouTube or Drive link turns into a player or a document preview.

**media** (any group of images/videos/documents on a page): one document per item with `group` ("behind-the-scenes"), `url`, `caption`, `type` (image, video or doc; optional), `order`, `published`.
The About page already has a "Behind the scenes" section that fills from `group: "behind-the-scenes"`. To add another on any page:
`<section data-gallery="my-group" hidden><h2>Title</h2><div data-mount></div></section>`

**site_text** (text edits): one document per page, e.g. `site_text/about` with a field `philosophy_1`. Any element marked `data-text="about.philosophy_1"` shows that text; the HTML text stays as the fallback. Marked so far: `home.hero_intro`, `about.philosophy_1`, `about.philosophy_2`, `about.journey_1`.

## Good to know
- Visitors keep a saved copy for 5 minutes. Add `?fresh` to any page address (for example `portfolio.html?fresh`) to load straight from Firebase after an edit.
- A document missing `order` or `published` is still shown. Only `published: false` hides it.
- Paste `firestore.rules` into Firebase Console, Firestore, Rules, then Publish.
