# Dubai bills — search playbook (living doc; update after every agent report)

Goal: real, full, legible Dubai restaurant receipts (AED), zero alcohol lines, not Ramadan.
Ranges: 3000–4000 (rare) · 600–3000 (main dataset → 1000).

## What WORKS (ranked by bills found per hour) — updated 9 Dec 2026 22:15

**For 3000–4000 specifically:** ① Arabic news stories about "overcharging"/"فاتورة مطعم في دبي" ("بالصور") — Gulf families post big alcohol-free bills; open EVERY image in the article (a sharper sibling photo resolves blurry digits) → Nusr-Et 3,850 (2015). ② Arab food vloggers who over-order (CZN Burak 2,606).

| # | Source / method | Keywords / how | Yield so far |
|---|---|---|---|
| 1 | **Tripadvisor photos via image search** | Google Images / Bing / DuckDuckGo `i.js` with `"Picture of <Restaurant>" bill` or `tripadvisor dubai restaurant bill`; TA photo filenames are the caption slug (`…/bill.jpg`, `…/receipt.jpg`); full-res = `media-cdn.tripadvisor.com/media/photo-o/<path>` via curl (TA pages themselves 403) | 3 receipts in ~30 min (NAR 655, Times of Arabia 738, Nusr-Et 2,260 w/ mojito); ~70% of first-page `"bill" "Picture of" <place> Dubai` results are real bills, but they're old (2015–19) and small, and the same ~15 recur — rotate restaurant names to get new ones |
| 2 | **Google Maps review search** | open place → Reviews → magnifier → `bill` (complaint reviews attach the printed check) + `receipt`/`فاتورة`/`الحساب`; contact-sheet the review photos, open only white-paper thumbnails | SLOW: ~30 places, ~600 review photos → 1 bill in 40 photos, mostly <600 or with alcohol; only Zuma 1,030 valid. Exact-word search ("VAT", "overcharged" → 0). Use only for a specific target restaurant |
| 3 | **TikTok Arabic "bill at the end" phrasing** | photo search `الفاتورة آخر شي دبي`, `الفاتورة اخر الفيديو دبي`; open posts by URL (some profile grids won't load) | RSVP 607; creators who always show the bill: @tastebuds_ae, @trywith.sarah, @uae.335678, @sara.deniz1, @dubai0006 (old posts) — mostly couples, 300–650 AED |
| 4 | **Arab food vloggers visiting Dubai who over-order** | e.g. @hanyfood (Hany Food) at CZN Burak: 2,606 AED for a small group, bill shown near the end | best lead for 2,000–4,000 alcohol-free bills |
| 4b | **Arabic news stories (Google/Bing Images, Arabic)** | `فاتورة مطعم دبي درهم`, `فاتورة نصرت دبي`, `بالصور فاتورة مطعم في دبي` → open the article, check every photo | Nusr-Et 3,850 + its 2,707 re-print in one story |
| 5 | Stack Exchange API (travel.stackexchange) | `api.stackexchange.com` with `filter=withbody` → image URLs | few, near misses |
| 6 | X/Twitter original images | `pbs.twimg.com/media/<id>?format=jpg&name=orig` | Long Teng 837 |

## What does NOT work (skip)
| Source / method | Why |
|---|---|
| YouTube (110 videos, 8 languages) | vloggers say the price but almost never film the receipt |
| Instagram (any keyword/hashtag) | multi-word & Arabic keyword search = "No results"; "dubai bill" = viral mega-bills + DEWA; @dubaibills has 0 posts |
| TikTok English searches ("dubai dinner bill", "bill reveal") | deal/promo videos and caption-only prices |
| TikTok numbers in query ("فاتورة 3000 درهم") | returns "199 AED offer" promos |
| Lemon8 | no UAE region; results are US/SG lifestyle |
| Reddit (any route) | 403/login wall; mirrors bot-check; images deleted |
| Luxury places on Google Maps (CZN Burak, Coya, Hakkasan, Al Hadheerah) | reviewers post food/chef photos, not bills |
| Famous names ("Nusr-Et bill", "Salt Bae bill") | viral 100k+ AED alcohol bills |
| Google Maps "Menu" photo category | menus only |
| Tripadvisor generic captions "receipt"/"the bill" | exhausted fast, skew to cheap cafés (<600); use exact `"Picture of <exact TA name>"` instead |
| Image search on receipt words ("Amount Due" "Municipality") | DEWA/legal noise — captions matter, not receipt text |
| TikTok bulk end-frame scan of review videos | only ~5% show a printed bill; mostly 90–450 AED |
| Google Maps: Cheesecake Factory, Karam Beirut, Em Sherif Café, Gunaydin, HuQQa | 0 or small/cocktail bills |
| Ramadan suhoor/iftar videos | excluded by rule |
| @foodsuae / @ny_reviews / @alfalasi_reviews | overlap the old folder (and recent posts small) |

## Keyword log (agents append: query → hits / looked at)

Raw per-query log: `_incoming/LEARNINGS.md` (155+ lines).

### Lessons 22:45
- Google Images CAPTCHAs after ~6 queries (shared connection) — pace 1 query / 2–3 min. Best phrasing: `"bill for" "Picture of" Dubai Tripadvisor`, `"our bill" "Picture of" Dubai Tripadvisor`, group words ("bill for 15").
- Bing `"Picture of <Restaurant>" bill` = food photos only (0/143). Yandex: 1 page then CAPTCHA.
- Tripadvisor loads in the built-in browser; review search "bill" works but few attach photos; gallery stops ~90 photos.
- Iraqi Facebook food pages ("ناشيونال جيوغرافيك مطاعم", "يوميات مطاعم بغداد") post Dubai bills of Iraqi groups → YABA 1,064; images via Bing copy tse1.mm.bing.net/th/id/<id>?w=1200.
- Saudi tabloids (slaati.com) use the bill TV still as main image → CZN Burak 793.
- Food blogs with receipt photos (eatgosee.com files named `<Name>-Receipt`, foodiva) → Monno 756; crawl their sitemaps for 600–800 bills.
- Luxury names on Tripadvisor (Zuma, Coya, Hakkasan, Nobu, LPM…) have no bill-captioned photos. Tripadvisor via image search is not a 3,000–4,000 source.
- Google Images in browser: space queries ≥6 s or CAPTCHA after ~45.
- **Korean Naver blogs** (m.blog.naver.com, search 두바이 영수증 / 두바이 레스토랑 영수증): travellers photograph receipts often (~7 in 108 posts) → At.mosphere 631; target groups/fancy places.
- **TikTok best for 3,000–4,000**: queue "فاتورة مطعم <upscale restaurant> دبي" for many upscale names, check the last 15% of every result video side by side (~25 s per 40 videos) → Carbone 3,214 (Atlantis The Royal, 8 guests). ~1 in-range bill per 400–500 videos.
- English "<name> dubai bill" on TikTok beats Arabic for international chains (reviewers like @nojokereview.ae) → Sexy Fish 1,205, Sushisamba 1,253. Arabic chain queries return Saudi/Kuwaiti branches — check the city.
- Korean Naver close to exhausted (800 posts/10k images OCR-screened → 7 bills). Burj Al Arab guests + Nusr-Et are the richest veins; luxury names = wine. OCR screen scripts: scratchpad/nv2/.
- Russian TikTok queries (счет ресторан дубай, чек ресторан дубай дирхам) → Gastronomy Atlantis 730; couples 300–900. Arabic name+فاتورة shows a bill in ~8/100 videos vs ~2/100 English. Check two points near video end (last 2–3%). Group-dinner wording = dead end.
- Russian TikTok/Telegram: poor for 3,000–4,000 (Coffeemania 858 only). Telegram in-channel search t.me/s/<ch>?q=чек works.
- Yahoo JP image: drained; "<restaurant> Dubai receipt" surfaces TA photos (swap photo-s→photo-o). DIFC/luxury bills ≥3000 almost always carry alcohol.
- Hotel-stay vlogs (EU couples, "makan di burj al arab habis") → Al Iwan 1,440 buffet bill. Malay/Indonesian, Gulf-phrasing, Persian/Turkish/Hindi TikTok, Google Maps, Bing/Pinterest/FB reposts, Arabic news image search, JP/CN blogs: all dead for 3,000+.
- TikTok buffet/brunch + EU hotel-stay vlogs: dead (videos show food, not bills); TikTok search rate-limits after ~20 queries. YouTube long vlogs: dead. Best remaining: Tripadvisor "Picture of <restaurant> Dubai" via Yahoo JP + OCR all photos.
- Zomato galleries (curl works, 0 receipts/1,000 photos), Foursquare (login), Yelp (403), direct Tripadvisor pages (DataDome captcha after ~40 loads): dead. TA via image search now mostly duplicates.
- Naver venue-name queries revived: At.mosphere 2,072, Cloud Fifty One 1,209 (business lunch for 6). Bing multilingual image search, TikTok creator mining: dead.
- TOP NOW: Daum blog tab (search.daum.net/search?w=fusion&col=blog&DA=STC&p=1..3&q=…) surfaces ~1,400 Naver posts unseen by Naver search → At.mosphere 2,072, Cloud Fifty One ×2, Ling Ling 730. Queries: "두바이 레스토랑 디르함 총", "두바이 맛집 영수증", "두바이 <area/cuisine> 디르함". Tistory/Brunch dead.
- RULE: add.py now rejects any bill DATED inside Ramadan (removed Scalini 11 Jun 2018 + Nusr-Et 9 Jun 2018).
- Korean business-lunch "draft receipts" (Sushisamba, Cloud Fifty One) = clean no-alcohol bills; next: «두바이 비즈니스 런치 후기», «<venue> 비즈니스 런치».

## 10 Dec 2026 update
- DEAD now: ALL Korean (Naver+Daum) incl. venue names, business lunch (couples only, <600), family/occasion (food photos, no bills). 27.8k posts seen.
- Business-lunch draft receipts at Cloud 51/Sushisamba/Filia = ~169 AED pp → only 4+ diners reach 600.
- Trying: Yandex/Instagram/Reddit, Thai/Viet/Indo/Filipino blogs, German/French/Italian/Spanish blogs.
- Agent gotcha: `( … ) &` chains inside Bash get killed silently — use run_in_background.
- DEAD: Thai/Viet/Indo/Filipino blogs, Pantip, Lemon8; Instagram #dubaibill; Reddit (blocked).
- RATE LIMIT: shared IP → Google ~40 queries then captcha, Yahoo JP/Brave/Bing block fast. Keep ≤3 search agents at once.
- Rejected 3000+: At.mosphere 3165 (gin), Nusr-Et 4625 (wine), ~3000 (sangria).
- BEST NEW VEIN (10 Dec): self-paying "honest review" IG accounts that end reels with the printed bill. @nojokereview.ae = gold (all 78 reels mined; only check new ones). Grab reel mp4 URL from page + ffmpeg frame (scratchpad/ig/grab.sh). Paid influencers never show bills.
- Also good: Arab YouTube vloggers «أغلى مطعم في دبي» show bill near end (TakaHisa 2265).
- add.py: "VIRGIN Pass Mojito" allowed; keep notes free of the word Ramadan (keyword check).
- TikTok PHOTO search (carousels ending in the bill) >> video search; images curl-able. TikTok blocks after ~40 videos.
- Honest-review accounts (1–3 diners) = 200–700 AED; for 3000+ target GROUP meals (عزيمة / طلعة الشباب / birthday).
- Bill-showing accounts: @marwaaltamimi_ (TikTok), @hndddiaries, @bite_tour, @sheno_hajyahia, @qnoha, @burnteaters, @dodi_tries, @foodreviewswithm.
- TikTok photo search «فاتورة <مطعم> دبي» / "we spent aed dubai dinner" / «الحساب صدمة دبي» = WORKS (Cullinan 2138, Zuma 1958, 3 Fils 953). Group words (عزيمة/طلعة الشباب/group dinner) = DEAD. Direct fetch now returns "Please wait" — capture search results in-page.
- DEAD: IG web location pages (grid won't load), IG «فاتورة <venue>» search (0 results), Yandex similar-image (all variants exhausted).
- LEAD: Turkish "hesap" bill accounts (@hesapkocaeli Dubai Oct 2024, @hesapciofficial) post every bill incl. trips abroad.
- #1 SOURCE NOW: TikTok photo search English "<restaurant> dubai review" / "<restaurant> dubai receipt" + OCR on EVERY carousel slide (bill often slide 6–20) → 15 bills in 2h. Sexy Fish DIFC richest. "<restaurant> dubai bill" = 0. Arabic spellings of Western names = junk.
- Reject any bill with a "Liquor/Liqour" category line even if items are AF.
- TikTok occasion words ("dubai birthday/anniversary dinner", "date night restaurant", "rating everything i tried dubai", «فاتورة مطعم <cuisine> دبي») ≈1 bill/20 queries. Area words, Russian, Hindi = dead.
- Agents must NOT run add.py themselves (one added an unverified bill).
- 10 Dec late: TikTok photo search is near-exhausted (50–65% of results already seen; last sweeps 0–1 bills/2h). Shift to: deep-scroll proven venues (40–60 results), Arabic/Gulf news viral-bill route, big-group Arabic phrasing.
- 11 Dec: Arabic news route exhausted (only known viral bills). Google captchas after ~50 in-page queries; Bing junk; Yahoo Japan images works slowly. Tripadvisor caption searches ("Picture of" Dubai "total bill"/"dinner bill"/"bill for 6") = best remaining.
- 11 Dec: Tripadvisor captions on Yahoo JP also near-drained (0 bills/2h; DDG script gets 0). Trying Google Maps review photos next.
- 11 Dec: Google Maps signed-out = limited view (7 photos/5 reviews) → dead unless signed in. TikTok proven-venue deep dive: logged-out photo search caps at 24 results; venues exhausted.
- 11 Dec: YouTube Gulf vlogs: 575 videos → 0 usable (wrong country/<600/alcohol). Only «أغلى مطعم في دبي»/«جربت مطعم فخم دبي» ever hit. Keep YT batches ≤60 videos; watch disk (frames filled 12GB).
- 11 Dec: Facebook/Threads/X/Snapchat via search engines = dead (0 bills; viral fakes, other countries). X via Yahoo JP site:x.com + api.fxtwitter.com works technically but yields nothing.
- 11 Dec: "dubai <cuisine> restaurant review" (greek, iraqi) still yields fresh bills; Persian/Afghan/mandi/Emirati/Indian-fine/Pakistani/Moroccan/Syrian/Egyptian = 0. tk3/db.json holds all seen TikTok posts.
- 11 Dec: TikTok cuisine sweep #4 (~200 queries, 72 cuisines) = 0 bills; then TikTok blocked search ("No results") for 35+ min after ~200 rapid queries. Pace ≤1 query/15s, 5-min pause every 60.
- 11 Dec: slow-paced TikTok (1 query/15s) never got blocked over 2h; ~1 bill per 100 "<restaurant> dubai review" queries on fresh venue names. Next: hotel restaurant names.
