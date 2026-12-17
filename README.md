# Dream Destinations

Dream Destinations is a fully static, responsive travel discovery website built with HTML5, CSS3, JavaScript (ES6+), and jQuery.

## Run locally

The project has no build step and no backend. Start any static server from the project root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/index.html`. The Python command is only a local development server; it is not part of the website implementation.

You can also open the HTML files directly, although using a static server is recommended.

## Features

- 60 destinations across six continents
- Destination detail pages, search, continent and style filters
- Interactive SVG-style destination map with text alternatives
- Destination comparison for up to three places
- Getaway finder and travel planner
- Hotel discovery searches across all 60 destinations, with live booking, Expedia, and map links
- Local favorites, itineraries, and submitted reviews
- Demo sign-in and sign-out
- Dark mode, mobile navigation, and responsive layouts

## Data and privacy

Budgets and trip durations are planning estimates. Hotel discovery cards do not invent property details, prices, amenities, or ratings; live listing information is provided by external booking sites. User reviews marked "Sample" are demonstration content only.

Favorites, local reviews, saved trips, profile preferences, and demo authentication state are stored in browser `localStorage`. They are visible only in the current browser and are not shared with a server. The demo authentication interface is not secure and must not be used with real passwords. A secure implementation requires a backend or trusted authentication service.

## Photography and sources

Destination photographs are sourced from Wikimedia Commons. Each destination album has three distinct photographs, with creator, license, and file-page source details where provided by Commons. Destination cards use responsive WebP thumbnails, descriptive alt text, lazy loading, and a local SVG fallback. Hotel discovery uses a different, destination-matched Commons photo for each of its 60 destination searches; those images are not claimed to depict a particular hotel. Hotel cards include responsive 960/1280-pixel WebP variants, source credits, and same-destination fallbacks; its hero uses a credited Commons sunset photo. The Sources page remains a directory of general travel resources, not destination-by-destination factual citations.

## COMPLETE DEBUGGING REPORT

**Audit date:** 2026-12-16

### Bug summary

| Measure | Result |
|---|---:|
| Bugs found in the implementation | 14 |
| Bugs fixed and verified | 14 |
| Partially fixed bugs | 0 |
| Unresolved implementation bugs | 0 |
| Files changed during the original debugging audit | 16 |
| Final test groups passed | 23 |
| Final test groups inconclusive | 1 |
| Final test groups failed | 0 |

An inconclusive result means the external host returned a bot/security/rate-limit response; it does not establish that the URL is broken. These numbers describe the original debugging audit's final test groups, not individual assertions. The photo-gallery follow-up below has a separate test summary. External network checks are reported separately from application bugs.

### Debugging tools used

- Node.js `--check` for JavaScript syntax.
- Node.js with jsdom and jQuery, installed under `/tmp/wanderworld-debug` (not added to project dependencies), for page initialization and DOM interaction tests.
- Python 3 and BeautifulSoup for HTML structure, duplicate ID, fragment, and local-reference checks.
- Python `tinycss2` for CSS syntax parsing.
- `curl` for static-server, image, and external-URL checks.
- Python's built-in `http.server` for local static-page smoke tests.

Chrome DevTools, a graphical browser, Lighthouse, a formal HTML validator, and real-device viewport testing were **not** available/used. jsdom checks DOM behavior; it does not render CSS, measure visual layout, or establish WCAG conformance.

### Fixed bugs

Every listed fix was applied in this audit and passed the test named below.

#### WW-01 — Mobile navigation button was hidden

- **Problem / cause:** The mobile rule hid every `.nav-actions .icon-btn`, including the hamburger itself.
- **Before:** `.nav-actions .icon-btn{display:none}`
- **After:** `.nav-actions .icon-btn:not(.hamburger){display:none}`
- **Fix:** Keep the hamburger visible at mobile widths; hide only the non-menu icon.
- **Tools:** CSS parser; jsdom/jQuery.
- **Files:** `css/responsive.css`
- **Test:** Triggered the menu button in jsdom and confirmed the menu opens and `aria-expanded` becomes `true`. Actual viewport rendering remains unverified.
- **Status:** Fixed.

#### WW-02 — Third comparison selection showed a false limit warning

- **Problem / cause:** The warning condition ran after adding the third destination, when the list had reached its maximum.
- **Before:** `if(compare.length>=3 && i<0) WW.toast(...)`
- **After:**
  ```js
  if (i >= 0) compare.splice(i, 1);
  else if (compare.length < 3) compare.push(id);
  else WW.toast("You can compare up to three destinations");
  ```
- **Fix:** Reordered the comparison selection branch and updated `aria-pressed`/selected state.
- **Tools:** jsdom/jQuery interaction tests; Node.js syntax check.
- **Files:** `js/destinations.js`, `css/style.css`
- **Test:** Selected three destinations without a warning, attempted a fourth, confirmed the list stayed at three and the warning appeared, then opened the compare modal.
- **Status:** Fixed.

#### WW-03 — Destination favorites did not consistently reflect saved state

- **Problem / cause:** Destination-detail favorites always rendered as unsaved, and removing favorites on the Favorites page did not refresh its visible list.
- **Before:** `<button>Save to favorites</button>` regardless of persisted state.
- **After:**
  ```js
  const saved = (WW.favorites().destinations || []).includes(d.id);
  $(".favorite-btn-wide").text(saved ? "Saved to favorites" : "Save to favorites");
  ```
- **Fix:** Synchronized initial/detail state and immediately rerender the active Favorites tab on saved-state changes.
- **Tools:** jsdom/jQuery interaction tests; localStorage test double.
- **Files:** `js/destinations.js`, `js/main.js`, `js/favorites.js`
- **Test:** Saved a destination from its detail route, verified persisted state and button appearance, and removed it from Favorites with the card disappearing immediately.
- **Status:** Fixed.

#### WW-04 — Hotel favorite identifiers broke for hyphenated categories

- **Problem / cause:** Parsing IDs by the last hyphen truncated categories such as `Mid-range` and `Family-friendly`.
- **Before:** `${destinationId}-${category}` then `slice(lastIndexOf("-"))`
- **After:** `${destinationId}|${category}` and split on the dedicated separator; old hyphen-format entries are still read where possible.
- **Fix:** Use a delimiter not used in destination IDs or category labels and add a remove control on the hotel-favorites tab.
- **Tools:** jsdom/jQuery interaction tests.
- **Files:** `js/hotels.js`, `js/favorites.js`
- **Test:** Saved a “Mid-range” New York search, opened Favorites, verified the full category/destination, then removed it and confirmed the empty state.
- **Status:** Fixed.

#### WW-05 — “Remember Me” was ignored

- **Problem / cause:** Sign-in always wrote the demo session to `localStorage`, so unchecked sessions persisted after browser restarts.
- **Before:** `localStorage.setItem("ww_demo_session", JSON.stringify(session))`
- **After:** `WW.set("ww_demo_session", session, v.remember ? "local" : "session")`
- **Fix:** Use session storage by default and persistent local storage only when “Remember Me” is checked. Sign-out clears both stores.
- **Tools:** jsdom/jQuery interaction tests with shared browser-storage doubles.
- **Files:** `js/auth.js`, `js/main.js`
- **Test:** Verified a default sign-up/session was only in session storage, a remembered sign-in was in local storage, the profile read the session, and sign-out cleared both.
- **Status:** Fixed.

#### WW-06 — User review text was inserted as HTML

- **Problem / cause:** User-controlled names, review text, and tips were interpolated directly into HTML, allowing stored content to create markup.
- **Before:** `<p>${r.text}</p>`
- **After:** `<p>${escapeHTML(r.text)}</p>`
- **Fix:** Escape review fields when rendering and when repopulating edit-form values; keep user strings as text.
- **Tools:** jsdom/jQuery interaction tests.
- **Files:** `js/main.js`, `js/reviews.js`
- **Test:** Submitted HTML-like text, confirmed it remained visible as text with no injected image element, then exercised review edit/delete and helpful count.
- **Status:** Fixed.

#### WW-07 — Planner activity changes were unsafe and not reliably saved

- **Problem / cause:** Click handlers were registered every time an itinerary regenerated; custom prompt text was interpolated as HTML; saved/exported plans used the original generated markup rather than the current edited activities.
- **Before:** The add-activity listener lived inside `generateTrip()` and appended `${text}` into an HTML string.
- **After:** Register delegated handlers once, add custom activity with jQuery `.text()`, and serialize the current itinerary DOM into `daysPlan` when saving/exporting. Added move-up/down controls.
- **Fix:** Prevent duplicate handlers and preserve safely entered, reordered, and removed activities.
- **Tools:** jsdom/jQuery interaction tests.
- **Files:** `js/planner.js`
- **Test:** Generated an itinerary, added script-like text, reordered it, saved, reopened it, removed an activity, saved again, and confirmed one updated trip with expected text-only activities.
- **Status:** Fixed.

#### WW-08 — Saved itineraries had no edit path

- **Problem / cause:** Saved trips could be deleted but not reopened for editing.
- **Before:** `<button class="delete-trip">Delete</button>`
- **After:** `<a href="planner.html?editTrip=...">Edit trip</a>` and restore `daysPlan` from browser storage; save replaces the same trip record.
- **Fix:** Support saved-trip editing without duplicating entries.
- **Tools:** jsdom/jQuery interaction tests.
- **Files:** `js/favorites.js`, `js/planner.js`
- **Test:** Saved a trip, used its Edit link, verified the itinerary restored, changed an activity, and confirmed the same saved record was updated.
- **Status:** Fixed.

#### WW-09 — Browser-storage failures were silent or could interrupt interactions

- **Problem / cause:** JSON reads silently returned fallback values, and storage writes/removals were not consistently guarded or surfaced.
- **Before:** `try { ... } catch { return fallback }` and direct unguarded `localStorage.setItem(...)`.
- **After:**
  ```js
  try { target.setItem(key, JSON.stringify(value)); return true; }
  catch (error) {
    console.error("Could not save browser data", error);
    this.toast("Could not save data. Check browser storage settings or available space.");
    return false;
  }
  ```
- **Fix:** Make storage failures observable and prevent success-shaped UI updates when a write fails.
- **Tools:** Node.js source review; jsdom test harness.
- **Files:** `js/main.js`, `js/auth.js`
- **Test:** Storage-backed features passed with a shared storage test double; a simulated quota failure returned `false` and displayed the storage error toast. Real browser quota/private-mode behavior was not available to induce.
- **Status:** Fixed.

#### WW-10 — Privacy footer link pointed to a missing fragment

- **Problem / cause:** `about.html#privacy` had no matching element ID.
- **Before:** `<h2>Privacy and storage</h2>`
- **After:** `<h2 id="privacy">Privacy and storage</h2>`
- **Fix:** Add the target fragment.
- **Tools:** BeautifulSoup fragment-target check.
- **Files:** `about.html`
- **Test:** Scanned all in-page fragments; all targets resolve.
- **Status:** Fixed.

#### WW-11 — Destination style filter omitted valid catalog styles

- **Problem / cause:** The catalog contained `Culture` and `Luxury`, but the filter offered neither.
- **Before:** `<option>Family</option></select>`
- **After:** `<option>Family</option><option>Luxury</option><option>Culture</option></select>`
- **Fix:** Align visible filter choices with destination data.
- **Tools:** HTML/catalog source checks.
- **Files:** `destinations.html`
- **Test:** Confirmed all catalog style values have filter options; destination filtering passed in jsdom.
- **Status:** Fixed.

#### WW-12 — SVG map controls were not keyboard accessible

- **Problem / cause:** Continent shapes and markers responded only to pointer clicks.
- **Before:** `.on("click", handler)` with no focusable SVG controls.
- **After:** `.attr({tabindex:"0",role:"button"}).on("click keydown", handler)` and handle Enter/Space.
- **Fix:** Enable keyboard activation and retain the text-based destination list.
- **Tools:** jsdom/jQuery interaction tests; source inspection.
- **Files:** `js/destinations.js`
- **Test:** Activated a destination marker by Enter in jsdom. No physical keyboard/screen-reader test was available.
- **Status:** Fixed in implementation; assistive-technology validation remains a limitation.

#### WW-13 — One destination photo URL returned 404 and images lacked fallback

- **Problem / cause:** One Unsplash photo ID was invalid; remote-only image loading could leave a broken image when unavailable.
- **Before:** The invalid photo ID was part of the shared image list; dynamic cards had no image error handler.
- **After:** Replace the invalid ID with a URL verified to return HTTP 200 and add `onerror="this.onerror=null;this.src='images/travel-placeholder.svg'"`.
- **Fix:** Correct the ID and provide a local fallback.
- **Tools:** `curl` against all unique Unsplash IDs; local asset existence check.
- **Files:** `js/data.js`, `js/main.js`, `js/hotels.js`, `js/destinations.js`, `css/style.css`, `images/travel-placeholder.svg`
- **Test:** All 11 unique image IDs returned HTTP 200; jsdom dispatched image errors and confirmed the local fallback source was selected.
- **Status:** Fixed.

#### WW-14 — Destination quiz result was appended outside the modal

- **Problem / cause:** The result handler searched for a `.section` ancestor from a quiz choice inside the modal, but the modal is attached directly to `body`; the answer therefore disappeared when the modal closed.
- **Before:** `$(this).closest(".section").append(result); $(".modal-backdrop").remove()`
- **After:** Append the suggested destination into the current modal and retain its close control.
- **Fix:** Keep the quiz answer visible and actionable after selection.
- **Tools:** jsdom/jQuery interaction tests; Node.js syntax check.
- **Files:** `js/search.js`
- **Test:** Opened the quiz, selected Beach, and verified a suggested destination link remained visible inside the modal.
- **Status:** Fixed.

### Test results

| Test group | Result |
|---|---|
| JavaScript syntax (`node --check`, all 9 JS files) | PASS |
| HTML parsing, required page structure, duplicate IDs, local links (14 pages) | PASS |
| In-page fragment targets | PASS |
| Local script/style/image references (81 references) | PASS |
| CSS parser (`tinycss2`, all 3 stylesheets) | PASS |
| Destination data shape (60 unique records, 6 continents) | PASS |
| Page initialization and shared header/footer (14 pages, jsdom) | PASS |
| Home search and theme toggle (jsdom) | PASS |
| Home budget calculator, packing checklist, destination quiz, newsletter response (jsdom) | PASS |
| Destination filtering and comparison (jsdom) | PASS |
| Detail routing/favorites (jsdom) | PASS |
| Hotel filtering and hotel/destination favorite save/remove (jsdom) | PASS |
| Getaway finder top-five scoring (jsdom) | PASS |
| Review create/edit/delete/helpful and markup escaping (jsdom) | PASS |
| Review destination/type/text filters (jsdom) | PASS |
| Sign-up/sign-in, remember-me, profile, sign-out (jsdom) | PASS |
| Planner create/add/reorder/remove/save/edit (jsdom) | PASS |
| Sources filter and contact-form demo response (jsdom) | PASS |
| Mobile menu state, map marker, and all 60 detail routes (jsdom) | PASS |
| Map continent selection and destination filtering (jsdom) | PASS |
| Simulated browser-storage quota failure feedback (jsdom) | PASS |
| Unique Unsplash URLs (11) | PASS (HTTP 200) |
| Local static server: all 14 HTML routes | PASS (HTTP 200) |
| External source URLs (10) | INCONCLUSIVE: 7 returned HTTP 401/403/429 due access restrictions; 3 returned 200/202 |

**Final totals:** 23 test groups passed, 1 inconclusive, 0 failed. These are local/static and jsdom tests, not real-browser visual tests.

### Final debugging checklist

- [x] All HTML files checked
- [x] All CSS files checked
- [x] All JavaScript files checked
- [ ] All jQuery functionality tested (implemented feature flows were exercised; not every control/edge case)
- [ ] All navigation links tested in a browser (local targets checked; external source hosts partly blocked)
- [ ] All forms tested (signup/sign-in, review, planner, contact, newsletter, and some search flows exercised; not every submit path)
- [ ] All buttons tested (major feature buttons exercised, but not every control)
- [ ] All hotel links checked end-to-end (Booking.com search returned HTTP 202; full browser navigation unavailable)
- [x] All 60 destination details rendered through the shared detail route
- [x] Review create/filter-related behavior, edit, delete, helpful actions exercised
- [x] Favorites persistence and removal exercised
- [x] Sign-in and sign-out logic exercised
- [ ] Mobile visual responsiveness at 320/375/768/1024/1440px (no graphical browser available)
- [ ] WCAG/assistive-technology conformance audit (not performed)
- [ ] Browser console in Chrome/Firefox (not available; jsdom checked page initialization)
- [x] All discovered implementation bugs documented
- [x] Implemented fixes verified by the tests listed above

### Remaining limitations (not counted as unresolved fixed-code bugs)

1. No graphical browser was available. CSS breakpoints were syntax-checked and the mobile menu state was tested in jsdom, but layout, image fallback rendering, cross-browser behavior, and the five requested physical viewport sizes were not visually verified.
2. Destination descriptions, season suggestions, attractions/activities, transport prompts, and budget ranges are generic planning estimates, not researched destination-specific facts. Verify locally before relying on them.
3. Hotel cards are category-based search links, not verified individual properties; no live prices, guest ratings, amenities, availability, or distances are claimed.
4. The Sources page is a general resource directory rather than destination-by-destination citations. Automated access to seven listed source sites was blocked/rate-limited, so URL presence was checked but their contents were not validated.
5. **Status updated by the photo-gallery follow-up below:** The original audit had no per-photo attribution records. It now includes Commons creator/license metadata and file-page links for the 180 selected photographs. Images remain externally hosted; 37 live thumbnail checks were rate-limited, and final 500-pixel renditions were not re-fetched. Verify the remaining external delivery and individual license details before production.
6. Demo accounts, favorites, reviews, and trips are browser-local only. They are not secure authentication, shared reviews, or server-backed bookings.

## Destination photo gallery follow-up

### Coverage and attribution

| Measure | Result |
|---|---:|
| Catalog destinations with photo albums | 60 |
| Unique Commons photo files | 180 (3 per destination) |
| Photos with a Commons license label | 180 |
| Photos with a named creator in Commons metadata | 179 |
| Photos with a direct license URL | 164 |
| Photos with a Commons description used for alt text | 179 |
| Files modified for the photo-gallery implementation | 14 |

The remaining creator and description use a transparent Commons-file-page/filename fallback. For the 16 records without a direct license URL, the gallery links to the Commons file page, which carries the licensing details. Thumbnails are served as WebP at available widths of 500, 800, or 1600 pixels. All photo cards use lazy loading; destination hero images are prioritized for their page.

The same destination albums appear on homepage cards, destination/search results, quick-getaway recommendations, saved cards, and destination detail pages. The Hotels page uses the first photo from each matching destination album, with its source credit; it does not imply that a destination photo depicts a specific listed property. The 2026-12-17 audit below supersedes the earlier hotel-photo implementation and its image checks.

### Selection issue found and resolved

- **Problem:** Two first-pass selections were too small for clear gallery display: `False Clown Anemonefish Great Barrier Reef Australia.jpg` (299 × 235) and `Zanzibar (tanzania).jpg` (354 × 522).
- **Cause:** Broad Commons search results included low-resolution files.
- **Fix:** Replaced them with `Great Barrier Reef snorkeling 2.jpg` (4000 × 3000) and `Puerto de Stone Town, Zanzíbar, Tanzania, 2024-05-31, DD 01.jpg` (8533 × 2991). Nine other small-source thumbnails were increased from 400 to 500 pixels where Commons provided a generated thumbnail.
- **Tools:** Wikimedia Commons MediaWiki API image information and license metadata; Node.js catalog checks.
- **Files changed:** `js/photo-data.js`
- **Test:** Confirmed the selected records are distinct, have Commons source pages and license labels, and expose WebP thumbnail URLs. A live HEAD check was rate-limited as described below, so this is not a claim that every final image was fetched by a browser.
- **Status:** Selection changes applied; visual rendering on a graphical browser remains unverified.

### Tests performed for the photo follow-up

- **PASS:** JavaScript syntax checks and data-shape assertions: 60 albums, exactly three unique photographs per album, non-empty alt text/license labels, and Commons source links.
- **PASS:** jsdom/jQuery interaction tests for homepage cards, quick-getaway cards and submitted results, destination detail gallery, and all 360 accommodation-search cards. Tested gallery open/close, next/previous including wraparound, thumbnails, arrow keys, Escape, focus restoration, WebP URLs, alt text, and source attribution. The temporary jsdom harness used jQuery 4.1.0; production pages reference jQuery 3.7.1.
- **PASS:** Gallery stylesheet parsing, photo-page script ordering on all six rendering pages, and `git diff --check`.
- **Photo follow-up totals:** 7 final test groups passed, 1 external-image check partially verified, and 0 application test groups failed.
- **PARTIALLY VERIFIED:** Of 180 live WebP thumbnail HEAD requests, 143 returned `200 image/webp`; 37 were rate-limited with HTTP 429. Nine thumbnail URLs were subsequently upgraded to 500-pixel renditions and were not re-fetched after the rate limit. The 429 results are inconclusive, not evidence that those images are missing.
- **NOT PERFORMED:** Graphical-browser, real-device/mobile-layout, Lighthouse, and screen-reader testing. jsdom does not validate visual layout or real-browser rendering.

## Hotels page modernization

**Audit date:** 2026-12-17

### Problems found and fixes

| Problem | Cause | Fix |
|---|---|---|
| Hotel results were generated by repeating every destination for generic stay categories rather than showing live hotel inventory. | The static site has no hotel inventory or availability API. | Replaced the repeated category cards with searchable destination stay searches and clearly link to live Booking.com and Expedia results instead of inventing property listings. |
| Search only matched destination names; destination selection, price/rating preferences, sorting, and favorites were incomplete or absent. | The page had a small destination/category/search toolbar and no provider handoff for live filters. | Added destination and trip-style filters, destination search, favorites, progressive loading, price and guest-rating preferences, and popularity/price sorting. Price, rating, and sort choices are encoded into outgoing Booking.com results because no local rate/rating feed exists. |
| Destination-search cards reused a fixed set of eight hotel-scene URLs, so images repeated and did not match their city. | `hotelPhotos[index % hotelPhotos.length]` cycled generic Unsplash accommodation photos across 60 destination results. | Superseded that set with a unique, location-matched lead image from each destination's Commons album; see the image refresh audit below. |
| Hotel cards did not load the curated destination photo metadata. | A previous iteration removed `photo-data.js` after replacing destination photos with hotel-scene stock imagery. | Load `photo-data.js` before `data.js`, use the matching destination's photo and attribution, and try that destination's remaining album photos if an image errors. |

### Verification and limitations

- **PASS:** `node --check js/hotels.js`, `git diff --check`, HTML duplicate-ID/local-asset checks, and CSS parsing with `tinycss2`.
- **PASS:** jsdom/jQuery interaction tests for initial results and pagination, text search, destination and trip-style filters, favorites, featured collections, outbound Booking.com/Expedia/Maps links, and generated price/rating/sort parameters.
- **SUPERSEDED:** The prior check confirmed the eight repeated Unsplash URLs returned HTTP 200. It did not establish that the photos matched the destination cards; the later Commons destination-image audit below covers the current implementation.
- **PARTIALLY VERIFIED:** Booking.com returned HTTP 202 and Expedia returned HTTP 429 to automated link checks. These are inconclusive host responses, not confirmation that manual browsing or the links are broken; check live navigation in a normal browser.
- **Limitation:** No backend or booking feed is configured, so actual property names, individual amenities, prices, guest ratings, dates, and availability are supplied by the linked booking sites rather than fabricated in Dream Destinations. External live filter query handling can vary by provider and was not fully verifiable under automated rate limits.
- **NOT PERFORMED:** Visual browser/device testing, Lighthouse, and screen-reader testing.

## Hotels page destination-image refresh

**Audit date:** 2026-12-17

### Problems, causes, and fixes

| Problem | Cause | Fix |
|---|---|---|
| Images repeated across destination results. | The Hotels page cycled eight generic Unsplash hotel-scene URLs with `index % hotelPhotos.length`, while displaying up to 60 destination searches. | Removed the shared image list and select the lead photo from the corresponding destination's Commons album. The 60 lead photo URLs are distinct. |
| Some valid lead photos were less useful or less representative than alternatives already in their destination album. | New York City led with Central Park instead of a Manhattan landmark; Rome led with Trevi Fountain instead of the Colosseum; Seychelles led with a bird instead of island scenery; Mauritius led with a resort pool instead of local scenery. | Reordered existing sourced album photos so New York City leads with One World Trade Center, Rome with the Colosseum, Seychelles with Anse Takamaka, and Mauritius with Chamarel Falls. Original images remain in their albums. |
| A city-scene photo could be mistaken for a specific hotel's property photo. | The Hotels page contains destination searches, not property records or a hotel-photo feed. | Label the photos as destination scenes, show a Commons source/creator/license credit per card, and clarify that actual properties are shown by the booking partners. No random hotel stock or generated image is used for destination cards. |
| The hero still used a generic hotel-stock photo unrelated to a destination. | Its CSS background was independent of the destination-photo catalogue. | Replaced it with a credited Seychelles sunset photo from Wikimedia Commons. |
| A broken lead image could leave an empty or misleading card. | Cards previously hid the failed image instead of trying another image for that city. | On image error, try the next photo in that destination's album and update its alt text and attribution. |
| Large image variants could waste bandwidth on mobile or cards. | The previous hotel photo URL used a fixed large rendition without a responsive source set. | Provide 960px and 1280px WebP renditions with responsive `srcset`/`sizes`; retain lazy loading after the first three cards, fixed card image dimensions, object-fit cropping, rounded card edges, and the existing hover zoom. |

### Verification

- **PASS:** Inventory checks found 60 destinations, 180 Commons photo records, 180 distinct source image URLs, and 60 distinct lead images. Each destination has a Commons file-page source, creator and license label for the selected lead photo.
- **PASS:** HTTP HEAD checks returned `200 image/webp` for the displayed source, 960px, and 1280px renditions for all 60 destination lead photos. The four newly promoted images (New York City, Rome, Seychelles, Mauritius) were rechecked at all three URL sizes after reordering. The current hero image also returned `200 image/webp`.
- **PASS:** A final live check tested all 181 current Hotels-page image URLs (60 source images, 60 960px renditions, 60 1280px renditions, and the hero image); all returned `200 image/webp`.
- **PASS:** A render smoke test confirmed 12 initial cards have 12 unique image URLs, attribution links, and both responsive renditions. The fallback handler was exercised and updated the image, alt text, and credit together.
- **PASS:** `node --check js/hotels.js`, `node --check js/photo-data.js`, and `git diff --check`.
- **PARTIALLY VERIFIED:** A separate bulk HEAD check of all 180 album thumbnails returned 160 `200` responses and 20 `429 Too Many Requests` responses from Wikimedia Commons. The 429s are host rate limits, not evidence that the files are missing. Every current Hotels-page lead image and responsive rendition was checked separately; the rate-limited URLs were alternate gallery/fallback photos.
- **NOT PERFORMED:** Graphical-browser, real-device, or Lighthouse testing. Responsive behavior was checked from the rendered `srcset`/`sizes` and existing CSS breakpoints, not by visual screenshot.