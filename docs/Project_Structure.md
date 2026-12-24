# DailyDiary – Cây dự án chuẩn

|                  |                                                                                |
| ---------------- | ------------------------------------------------------------------------------ |
| **Vai trò**      | Nguồn chuẩn **duy nhất** cho cấu trúc thư mục. Tài liệu và skill khác chỉ link tới đây. |
| **Phiên bản**    | 66 (25/12/2026), xem [Lịch sử thay đổi](#lịch-sử-thay-đổi)                      |
| **Liên quan**    | Mô hình dữ liệu: `Project_Specs.md` mục 5.4 · Kế hoạch: `MVP_Plan.md` · Quyết định: `adr/` |

## Quy tắc dùng cây này

1. **Trước khi tạo, di chuyển hoặc xóa file:** tìm vị trí đúng trong cây dưới đây. Không tạo thư mục ngoài cây.
2. **Cần chỗ mới mà cây chưa có:** sửa file này **trong cùng thay đổi** (cùng commit) với code, thêm một dòng
   vào [Lịch sử thay đổi](#lịch-sử-thay-đổi). Đổi cấu trúc lớn (thêm thư mục cấp cao, đổi cách chia tầng) thì
   viết thêm một ADR trong `docs/adr/`.
3. **Khi một bước tạo ra file đang ghi `(Bn)`:** bỏ nhãn `(Bn)` ở dòng đó để cây phản ánh đúng hiện trạng.
4. **Không chép cây này sang tài liệu khác**; chỉ link tới `docs/Project_Structure.md`.

Ký hiệu: không nhãn = đã có trên đĩa · `(Bn)` = sẽ tạo ở bước n trong `MVP_Plan.md` · `[sinh tự động]` = không sửa tay
· `[không commit]` = nằm trong `.gitignore`.

## Cây thư mục hiện tại

Đối chiếu với đĩa ngày 22/12/2026: 541 file được theo dõi (không tính `.claude/` và bản chép skill trong `.github/`), so với 97 file ở
[khung ban đầu](#khung-dự-án-ban-đầu).

```
dailydiary/
├── CLAUDE.md                         # chỉ dẫn cho Claude Code (luôn được nạp)
├── README.md                         # giới thiệu ngắn + cách cài đặt, chạy thử
├── LICENSE
├── .mcp.json                         # MCP server cho Claude Code (Context7)
├── .gitignore  .gitattributes  .editorconfig
├── docker-compose.yml                # local: MongoDB, MinIO + minio-init (bucket ảnh và sao lưu), Mailpit (bắt email)
├── render.yaml                       # Render Blueprint: API production (api.jotly.io.vn)
├── docker-compose.prod.yml           # phương án dự phòng: chạy API production trên máy cá nhân (cổng 127.0.0.1:8000) qua Cloudflare Tunnel
├── .dockerignore                     # ngữ cảnh build của apps/api/Dockerfile (gốc repo): chỉ apps/api + shared/
│
├── .claude/                          # cấu hình Claude Code dùng chung cả repo
│   ├── settings.json                 # plugin dùng chung (marketplace + enabledPlugins), vd. taste-skill
│   ├── claude-security-guidance.md   # mô hình đe dọa, quy tắc bảo mật
│   └── skills/                       # skill quy trình: implement-feature, add-db-change, deploy,
│                                     # privacy-check, date-timezone-rules, seed-demo-data
├── .github/workflows/
│   ├── ci.yml                        # job api / web / e2e
│   └── jobs.yml                      # cron mỗi giờ: purge_accounts, purge_trash, send_reminders, backup_db --if-due, backup_photos --if-due (production)
│
├── project-map/                      # [không commit] trang Vite + React giải thích dự án cho người mới (npm run dev, cổng 5174); chỉ dùng cục bộ
│
├── docs/
│   ├── Project_Specs.md              # đặc tả hệ thống hiện tại (màn hình, tính năng, phi tính năng, kiến trúc, vận hành)
│   ├── Project_Structure.md          # FILE NÀY
│   ├── MVP_Plan.md                   # kế hoạch theo bước, các quyết định Q1..Qn
│   ├── Deploy.md                     # hướng dẫn triển khai production từng bước, việc định kỳ, sự cố thường gặp
│   ├── LAW.md                        # yêu cầu Google Play và luật dữ liệu Việt Nam: việc cần làm, nguồn, điểm chưa kiểm chứng
│   ├── Roadmap.md                    # định hướng: bối cảnh, lộ trình, kiếm tiền, rủi ro, ý tưởng, nhật ký quyết định
│   ├── Backlog.md                    # việc tồn đọng sau bản 1.0 (danh sách duy nhất)
│   ├── Social_Plan.md                # kế hoạch tính năng xã hội: bạn bè, sổ chung, chuỗi (ADR 0007)
│   └── adr/                          # quyết định kiến trúc: NNNN-<ten>.md
│
├── shared/                           # dùng chung cho api và web; chỉ sửa ở đây
│   ├── limits.json                   # giới hạn theo cấp tài khoản (beta | free | premium)
│   ├── icons.json                    # bộ biểu tượng, sub icon gợi ý
│   └── flag_colors.json              # bảng màu cờ hiệu
│
└── apps/
    ├── api/                          # Backend: Python 3.12 (uv), FastAPI, MongoDB
    │   ├── .claude/skills/           # api-conventions, fastapi-backend
    │   ├── pyproject.toml  uv.lock  .python-version
    │   ├── .env.example              # .env [không commit]
    │   ├── Dockerfile                # build từ gốc repo để mang theo shared/; chỉ chạy uvicorn (migration chạy tay, docs/Deploy.md)
    │   ├── app/
    │   │   ├── main.py               # create_app(), lifespan, middleware, gắn router
    │   │   ├── core/                 # hạ tầng dùng chung, KHÔNG chứa nghiệp vụ
    │   │   │   ├── config.py         # Settings (biến môi trường)
    │   │   │   ├── errors.py         # ApiError + định dạng lỗi chuẩn
    │   │   │   ├── logging.py        # log request (không ghi body/query; che token ở /public/shares/***)
    │   │   │   ├── limits.py         # đọc shared/limits.json
    │   │   │   ├── rate_limit.py     # slowapi limiter + handler 429
    │   │   │   ├── catalog.py        # đọc shared/icons.json (danh sách bộ icon, bộ mặc định)
    │   │   │   ├── text.py           # chuẩn hóa NFC, norm từ khóa không dấu
    │   │   │   ├── security.py       # cookie phiên, get_current_user, CSRF, header bảo mật (HSTS, nosniff, chặn iframe)
    │   │   │   ├── oauth.py          # Authlib Google
    │   │   │   ├── mailer.py         # gửi email qua SMTP (Gmail thật, Mailpit local), chạy ngoài event loop: góp ý, thư xác nhận xóa tài khoản
    │   │   │   └── storage.py        # boto3: ký URL PUT/GET, kiểm tra object, xóa theo lô (báo lỗi từng key); dependency S3 / OptionalS3
    │   │   ├── db/
    │   │   │   ├── client.py         # AsyncMongoClient, dependency Db
    │   │   │   ├── collections.py    # tên collection
    │   │   │   ├── migrate.py        # python -m app.db.migrate
    │   │   │   └── migrations/       # m0001_initial.py, m0002_user_icon_set_onboarded.py, m0003_share_links.py, m0004_entries_icon_set_norm.py, m0005_user_custom_flag_colors.py, m0006_user_avatar_key.py, m0007_entries_norm_backfill.py, m0008_feedback_emailed_at.py, m0009_deletion_log.py, m0010_social_journal.py, m0011_journal_requests.py, m0012_letters.py, m0013_journal_generation.py, m0014_user_reminder.py, m0015_user_reminder_token.py, m0016_letter_notified_on.py
    │   │   ├── schemas/              # Pydantic, một file mỗi tài nguyên: XxxCreate/XxxUpdate/XxxOut (users.py, entries.py, photos.py, calendar.py, pixels.py, search.py, shares.py, account.py, feedback.py, social.py, letters.py)
    │   │   ├── services/             # nghiệp vụ + truy vấn MongoDB; tham số đầu là user_id (users.py, entries.py, photos.py, calendar.py, pixels.py, search.py, shares.py,
    │   │   │                         # account.py: xóa toàn bộ dữ liệu, xóa tài khoản, dọn kho; feedback.py;
    │   │   │                         # maintenance.py: dọn thùng rác quá hạn, không theo một người dùng; reminders.py: email nhắc viết (ADR 0008);
    │   │   │                         # friendships.py, journal_invites.py, shared_journals.py, shared_photos.py (F-11); letters.py)
    │   │   ├── routers/              # health, auth (Google + dev-login chỉ local/test), me, entries, photos, calendar, pixels,
    │   │   │                         # search (/search, /keywords/top, /sub-icons/top), shares (F-10: chủ trang + /public/shares);
    │   │   │                         # feedback (POST /feedback), friendships + shared_journals (F-11), letters (thư gửi tương lai GET/POST/DELETE /letters), reminders (POST /public/reminders/{token}/off, ADR 0008)
    │   │   └── jobs/                 # tác vụ định kỳ: uv run python -m app.jobs.run <tên> (run.py);
    │   │                             # purge_accounts.py (làm nốt xóa tài khoản dang dở), backup_db.py (sao lưu + khôi phục DB),
    │   │                             # backup_photos.py (chép ảnh tăng dần sang kho sao lưu), blobstore.py (giao diện kho sao lưu)
    │   ├── scripts/                  # công cụ chạy tay, dùng môi trường của api (uv run python scripts/...)
    │   │   ├── export_openapi.py     # xuất OpenAPI cho web (npm run gen:api, CI kiểm tra lệch)
    │   │   ├── metrics.py            # chỉ số giữ chân beta (D7/D30, ngày ghi/tuần, ghi đúng ngày, sổ chung còn ấm); chỉ đọc, chỉ in số tổng hợp
    │   │   └── seed_demo.py          # (B14) nạp dữ liệu mẫu 3 tháng vào DB local
    │   └── tests/
    │       ├── conftest.py           # DB *_test, client, make_client (phiên đăng nhập), alice/bob
    │       ├── fakes.py              # kho ảnh giả (FakeStorage), kho sao lưu giả (FakeBlobStore) + byte đầu WebP/JPEG/PNG mẫu
    │       ├── unit/                 # hàm thuần, không cần DB
    │       ├── db/                   # migration, index, validator
    │       ├── api/                  # test_<router>.py: thành công, dữ liệu sai, truy cập chéo
    │       └── jobs/                 # test_<tác vụ>.py (gồm test_metrics.py cho scripts/metrics.py); test_minio_integration.py tự skip khi không có MinIO
    │
    └── web/                          # Frontend: React + Vite + TypeScript
        ├── .claude/skills/           # web-conventions
        ├── package.json  package-lock.json  .npmrc  .oxlintrc.json  components.json
        ├── vite.config.ts  playwright.config.ts  tsconfig.json  tsconfig.app.json  tsconfig.node.json
        ├── index.html  .env.example
        ├── public/                   # file tĩnh phục vụ nguyên trạng: favicon, biểu tượng app (app-icon.svg gốc + PNG, manifest.webmanifest), qr-tai.svg (mã QR tới /tai), og.png (ảnh xem trước khi gửi link), _headers (header bảo mật, cache cho Cloudflare Pages), assets/404.html (file build thiếu thì trả 404)
        ├── scripts/                  # công cụ chạy tay, không vào bản build: subset_fonts.py (tạo font tự host trong src/assets/fonts/)
        ├── e2e/                      # smoke test Playwright: <luồng>.spec.ts; session.ts (đăng nhập thử)
        └── src/
            ├── main.tsx  App.tsx  index.css  vite-env.d.ts
            ├── sw.js                     # service worker: chỉ giữ khung app (ADR 0009); vite.config.ts điền danh sách file lúc build
            ├── assets/
            │   └── fonts/            # [sinh bằng scripts/subset_fonts.py] commissioner-vi.woff2 (Commissioner biến thiên,
            │                         # wght 400–800 + FLAR 0–100), young-serif-logo.woff2 (chữ logo); đã cắt còn ký tự
            │                         # tiếng Việt + Latin; OFL-Commissioner.txt, OFL-YoungSerif.txt (giấy phép)
            ├── api/
            │   ├── client.ts         # openapi-fetch, credentials: "include"
            │   ├── openapi.json      # [sinh tự động] từ scripts/export_openapi.py
            │   └── schema.d.ts       # [sinh tự động] npm run gen:api
            ├── routes/               # router.tsx (createRouter(queryClient)), prefetch.ts (loader tải trước dữ liệu của màn khi có /me),
            │                         # RootLayout.tsx (+ RootLoading), ErrorPage.tsx (lỗi route), <Tên>Page.tsx
            │                         # (mỏng, ghép từ features; ghép feature với nhau ở đây, vd. DayPage = entry + share, HomePage = landing + share);
            │                         # route có khung riêng trên điện thoại khai báo handle.phoneChrome ('tabs' | 'none');
            │                         # trong bản build: LoginPage, OnboardingPage, TodayPage, ProfilePage, NotFoundPage,
            │                         # DayPage (/day/:date), DayEditPage (/day/:date/edit), BackfillPage (/day/:date/backfill),
            │                         # SharePage (/s/:token), SharedListPage (/profile/shares), LettersPage (/profile/letters), TrashPage (/profile/trash), SocialPage (/social), ReminderOffPage (/r/:token, công khai),
            │                         # TimelinePage (/timeline), PixelsPage (/pixels),
            │                         # SearchPage (/search), PrivacyPage (/privacy, công khai); chỉ có khi chạy dev: DevUiPage (/dev/ui)
            ├── features/             # mỗi tính năng một thư mục
            │   ├── health/           # kiểm tra kết nối API
            │   ├── landing/          # trang chủ /: bản giới thiệu cho khách; đã đăng nhập thì `/` mở /today, trừ khi bấm logo (/?landing).
            │   ├── auth/             # trang đăng nhập + trạng thái lỗi (loginState.ts), RequireAuth (bảo vệ route, mở khi mất mạng), useNeedsNetwork.ts
            │   │                     # AccountGate.tsx (app đã cài: hỏi lại tài khoản lần mở đầu), AccountRow.tsx (ảnh + tên + email)
            │   ├── profile/          # 3 bước lần đầu, Hồ sơ & cài đặt (giao diện; components/ vì ≥ 6 component);
            │   │                     # PATCH /me; xóa toàn bộ dữ liệu, xóa tài khoản (confirm.ts, useJournalData.ts);
            │   │                     # dung lượng ảnh (components/StorageUsage.tsx); giờ nhắc viết (components/ReminderField.tsx), trang tắt nhắc từ email (ReminderOff.tsx);
            │   │                     # đổi bộ icon tức thì, gộp lượt lưu (useIconSetChoice.ts); báo chưa lưu được (components/SaveError.tsx)
            │   ├── entry/            # màn Hôm nay, chi tiết một ngày, Sửa trang cũ, Ghi bù, Thùng rác (Trash.tsx); bản điện thoại B10;
            │   │                     # entries.ts: GET/PUT/DELETE /entries + khôi phục; useDay.ts (dayQuery); uploadPhoto.ts
            │   │                     # (nén + PUT presigned, có tiến độ); useRecentDays.ts (7 ngày qua, chuỗi, trang gần nhất), useFrequentSubIcons.ts
            │   │                     # (sub icon hay dùng); useAutosave.ts (tự lưu + nháp + xung đột, components/ConflictDialog.tsx);
            │   │                     # OfflineToday.tsx (trang hôm nay khi mất mạng), components/HeldDraftNotice.tsx (bài ngoại tuyến chưa gửi được), DayClock.tsx (dải 24 giờ), WeekStrip.tsx (7 ngày qua + chuỗi, dưới hàng chấm điểm), GuideTour.tsx + tour.ts (hướng dẫn cho người mới: máy tính phóng vào từng chỗ, điện thoại chỉ dời vùng sáng; làm xám phần còn lại); components/ vì ≥ 6 component
            │   ├── install/          # cài lên màn hình chính (ADR 0009): thẻ mời ở Hôm nay, nút cài + bảng chỉ cách thêm bằng tay, InstallSteps.tsx (các bước dùng chung), InstallPage.tsx (trang công khai /tai: điện thoại, Windows, mã QR), DesktopDownloads.tsx (nút cài Windows + Microsoft Store + mã QR, dùng chung với trang chủ)
            │   ├── timeline/         # dòng thời gian theo tháng: danh sách, nhịp điểm, lịch, thống kê tháng, hôm nay chưa viết +
            │   │                     # chấm điểm nhanh, bản điện thoại (thiết kế B8, B10);
            │   │                     # GET /entries?month (danh sách), GET /calendar/{y}/{m} (lịch + chuỗi ngày)
            │   ├── calendar/         # dự phòng, chưa dùng: lịch tháng nằm trong timeline/ theo thiết kế B8
            │   ├── pixels/           # Year in Pixels cả năm; GET /pixels/{year} (dạng gọn), xem nhanh ngày qua GET /entries/{day}
            │   ├── recap/            # cuốn sổ của tháng + kệ sổ cả năm: MonthBook.tsx (/timeline/:month), YearShelf.tsx (trong /pixels?view=shelf),
            │   │                     # RecapCard.tsx (thẻ ở Hôm nay đầu tháng và Dòng thời gian), BookCover.tsx (bìa vẽ từ điểm), CoverImageDialog.tsx + coverImage.ts
            │   │                     # (lưu/chia sẻ ảnh bìa, vẽ bằng canvas), tiles.ts (hình ô dùng chung), recap.ts; không có API riêng
            │   ├── search/           # tìm theo từ khóa + bộ lọc; GET /search (chờ ngừng gõ 300 ms, Xem thêm theo cursor), /keywords/top
            │   ├── share/            # Chia sẻ một trang (F-10, thiết kế B8): hộp thoại, trang người nhận, trang đang chia sẻ,
            │   │                     # link đã tắt; kiểu lấy từ schema.d.ts, dữ liệu mẫu demoShares.ts; components/
            │   ├── social/           # Bạn bè + sổ chung 1–1 (F-11, ADR 0007): SocialPage.tsx, social.ts (kiểu OpenAPI), useSocial.ts,
            │   │                     # sharedPhotoUpload.ts (ảnh presigned), components/ (FriendCodeCard, SocialSections, JournalDetail);
            │   │                     # route /social trong router.tsx + tab nav AppNav; test SocialPage.test.tsx
            │   ├── letters/          # Thư gửi tương lai (GĐ2 giữ chân): Letters.tsx (form + danh sách, niêm phong/đến hạn),
            │   │                     # useLetters.ts (GET/POST/DELETE /letters), LetterNotice.tsx (thẻ báo ở Hôm nay), lettersSeen.ts (đã xem trên máy), test; route /profile/letters
            │   ├── feedback/         # form góp ý (FeedbackDialog, useSendFeedback); trang Hồ sơ ghép vào
            │   └── legal/            # trang pháp lý công khai: PrivacyPolicy.tsx (chính sách quyền riêng tư, đặc tả 4.1; email liên hệ)
            ├── components/
            │   ├── ui/               # component shadcn: npx shadcn@4.22.0 add <tên> (đã chỉnh theo hệ thiết kế 1.1;
            │   │                     # có dialog, alert-dialog, switch, dropdown-menu; button có biến thể cta) + tự viết theo
            │   │                     # B11-Components: card.tsx (Card raised/low/flat/interactive), segmented.tsx (Segmented)
            │   ├── diary/            # thành phần nhật ký dùng chung: main/sub icon, chọn điểm, cờ hiệu,
            │   │                     # chip từ khóa, ô lịch, ô pixel, thẻ nhật ký, ô ảnh + trình xem ảnh, tải ảnh (PhotoUploader),
            │   │                     # BottomSheet (bảng trượt/hộp thoại dùng chung cả app: layout responsive | sheet), Toast (thông báo nổi dùng chung), SyncStatus (Đang lưu / Đã lưu / Chưa đồng bộ),
            │   │                     # xem nhanh một ngày (DayPeek); Stamp (dấu Đã lưu / Đang lưu / Chưa đồng bộ / Lỗi / Trong thùng rác),
            │   │                     # DayMorph (chuyển cảnh nối icon ngày → trang ngày, React <ViewTransition>); NotebookPage + FlagRibbon (khung trang sổ:
            │   │                     # lỗ đục, lề hồng, ruy băng cờ); EntryCard + EntryPhoto + EntryPhotoStack (thẻ / trang ngày B11-DayCard, B7)
            │   └── layout/           # logo, ảnh đại diện, thanh điều hướng (máy tính + tab dưới điện thoại), khung trang,
            │                         # thanh ngoại tuyến (OfflineBanner), thẻ nổi "Đang đánh thức máy chủ…" (WakingBanner) và "Jotly có bản mới" (UpdatePrompt), trạng thái trang (PageStates: đang tải, 404, lỗi, cần có mạng), logo Google (GoogleMark), nút chọn ngôn ngữ VI/EN (LanguageSwitch),
            │                         # khung công khai (PlainFrame: 404/lỗi khi chưa đăng nhập)
            ├── lib/                  # query.ts, limits.ts, utils.ts, catalog.ts (icons/cờ từ shared/),
            │                         # theme.ts (Sáng / Tối / Hệ thống / Theo giờ), date.ts (ngày theo múi giờ hồ sơ),
            │                         # motion.ts (đường cong, thời lượng, giảm chuyển động, withViewTransition),
            │                         # profile.ts (GET/PATCH /me), session.ts (đăng xuất, đăng nhập thử), text.ts (bỏ dấu, tô sáng),
            │                         # demo.ts (dữ liệu mẫu chỉ cho dev, bỏ khi có API; ?demo=empty xem màn trống; demoWrite lưu tạm trong tab),
            │                         # i18n.ts (i18next: ngôn ngữ vi/en lưu ở localStorage, t cho code ngoài component, useT/useLanguage cho component; tiếng Anh tải riêng), rich.tsx (chữ dịch có thẻ <b> giữa câu), image.ts (kiểm tra loại/kích thước, nén WebP + ảnh thu nhỏ: preparePhoto/prepareAvatar), online.ts (trạng thái mạng), serverWake.ts (nhận ra request chậm khi máy chủ ngủ dậy, chờ máy chủ thức trước khi sang Google);
            │                         # autosave.ts (bộ máy tự lưu, F-06), storage.ts (nháp IndexedDB qua `idb`), pendingDrafts.ts (gửi nháp còn kẹt lúc mở app), offline.ts (hồ sơ rút gọn để mở khi mất mạng), appUpdate.ts (đăng ký service worker, báo bản mới), install.ts (cài lên màn hình chính);
            │                         # usage.ts (GET /me/data-summary: số trang/ảnh + dung lượng, dùng ở Hồ sơ và ô tải ảnh)
            ├── locales/              # bản dịch giao diện (ADR 0006): vi/ (nguồn chuẩn) và en/, mỗi tính năng một file <nhóm>.ts
            │                         # (common, catalog, errors, components, landing, auth, profile, entry, timeline, pixels, search,
            │                         # share, social, letters, feedback, legal), index.ts gom lại, shape.ts (kiểu Shape: bản dịch phải đủ khóa tiếng Việt),
            │                         # i18next.d.ts (kiểu khóa lấy từ vi/)
            ├── styles/               # shadcn-tailwind.css (vendored), motion.css (keyframes jot-*, cử chỉ lift/cta/press/pick,
            │                         # chuyển cảnh nối View Transitions, giảm chuyển động), fonts.css (@font-face cho font tự host trong assets/fonts/)
            └── test/                 # setup.ts (cấu hình Vitest), withMe.tsx (giả /me và API nhật ký khi render test),
                                      # demoApi.ts (giả API chia sẻ)
```

## Quy ước bên trong thư mục

**Backend (`apps/api/app`)**
- Tên file `snake_case`. Một tài nguyên dùng cùng tên ở ba tầng: `routers/entries.py`, `services/entries.py`,
  `schemas/entries.py`.
- Chiều phụ thuộc: `routers → services → db`; `core` dùng được ở mọi tầng; `services` không import `routers`.
- Test: `tests/api/test_<router>.py`, `tests/unit/test_<module>.py`, `tests/db/test_<chủ đề>.py`.

**Frontend (`apps/web/src`)**
- Thư mục feature **phẳng**: `<Tên>.tsx` (component, PascalCase), `use<Tên>.ts` (hook TanStack Query),
  `<tên>.ts` (hàm thuần, camelCase), `<Tên>.test.tsx` cạnh file được test. Chỉ tách thư mục con `components/`
  khi feature có từ 6 component trở lên.
- Feature không import feature khác; phần dùng chung đưa lên `components/` hoặc `lib/`.
- `routes/` chỉ ghép trang từ feature, không gọi API trực tiếp.

**Không đặt**
- Không đặt code ở `apps/*/` gốc ngoài các file cấu hình đã liệt kê.
- Không thêm thư mục `utils/`, `helpers/`, `common/` chung chung; đặt theo vai trò (`lib/`, `core/`).
- Không commit file `.env`, `dist/`, `node_modules/`, `.venv/`, `test-results/`.

## Những gợi ý đã cân nhắc nhưng chưa áp dụng

- **Proxy `/api` qua Vite thay cho CORS khi chạy local:** chưa dùng. Cookie, CORS và CSRF đã được thiết kế và test
  theo mô hình hai origin (`localhost:5173` gọi `localhost:8000`). Sẽ xem lại ở bước 4, khi chốt tên miền production.
- **`seed/` ở gốc repo:** đã bỏ. Script nạp dữ liệu cần client MongoDB và cấu hình của api, nên đặt ở
  `apps/api/scripts/seed_demo.py`.

## Khung dự án ban đầu

Ghi lại để thấy dự án lớn lên thế nào; **không dùng để đặt file mới** (dùng [cây hiện tại](#cây-thư-mục-hiện-tại)).
Lấy từ lịch sử git, không tính các file khóa phụ thuộc chi tiết.

### Mốc 0 — Workspace gốc (16/10/2026, commit `e06edd2`)

22 file, chỉ có tài liệu và skill, chưa có dòng code nào. Lúc này dự án còn định dùng **PostgreSQL** (skill backend có
`alembic-async.md`, `db-session.md`); một ngày sau đổi sang MongoDB (ADR 0001).

```
DailyDiary/
├── CLAUDE.md  LICENSE  .mcp.json
├── .claude/
│   ├── claude-security-guidance.md
│   └── skills/          # add-db-change, date-timezone-rules, deploy, implement-feature, privacy-check, seed-demo-data
├── docs/
│   ├── Project_Specs.md # đặc tả v0.1
│   └── MVP_Plan.md
└── apps/
    ├── api/.claude/skills/
    │   ├── api-conventions/
    │   └── fastapi-backend/   # SKILL.md + references/: alembic-async, db-session, auth-google-cookie,
    │                          # rate-limit, s3-presigned, settings-lifespan, testing
    └── web/.claude/skills/web-conventions/
```

### Mốc 1 — Khung nền móng, Bước 1 (17/10/2026, commit `f8b1097`)

Bản đầu tiên của file này. 97 file (không tính `.claude/`): API chỉ có `/health`, web chỉ có trang kiểm tra kết nối,
mọi thư mục tính năng là `.gitkeep` chờ các bước sau.

```
dailydiary/
├── CLAUDE.md  README.md  LICENSE  .mcp.json
├── .gitignore  .gitattributes  .editorconfig
├── docker-compose.yml                # MongoDB + MinIO
├── .github/workflows/ci.yml          # job api / web / e2e
├── docs/
│   ├── Project_Specs.md  MVP_Plan.md  Project_Structure.md
│   └── adr/                          # README, 0001-mongodb, 0002-session-in-db, 0003-vendor-shadcn-css, 0004-project-structure
├── shared/                           # limits.json, icons.json, flag_colors.json
└── apps/
    ├── api/
    │   ├── pyproject.toml  uv.lock  .python-version  .env.example
    │   ├── app/
    │   │   ├── main.py
    │   │   ├── core/                 # config, errors, limits, logging, rate_limit
    │   │   ├── db/                   # client, collections, migrate, migrations/m0001_initial.py
    │   │   ├── routers/              # health.py
    │   │   ├── schemas/  services/  jobs/   # trống (__init__.py)
    │   ├── scripts/export_openapi.py
    │   └── tests/                    # conftest.py; api/ (test_health, test_errors); db/ (test_migrations); unit/ (test_limits)
    └── web/
        ├── package.json  package-lock.json  .npmrc  .oxlintrc.json  components.json
        ├── vite.config.ts  playwright.config.ts  tsconfig*.json  index.html  .env.example
        ├── public/favicon.svg
        ├── e2e/smoke.spec.ts
        └── src/
            ├── main.tsx  App.tsx  index.css  vite-env.d.ts
            ├── api/                  # client.ts, openapi.json, schema.d.ts
            ├── routes/               # router.tsx, RootLayout.tsx, HomePage.tsx, NotFoundPage.tsx
            ├── features/
            │   ├── health/           # HealthStatus.tsx (+ test), useHealth.ts — "API: ok"
            │   └── auth/ calendar/ entry/ feedback/ pixels/ profile/ search/ timeline/   # .gitkeep
            ├── components/
            │   ├── ui/button.tsx
            │   └── layout/           # .gitkeep
            ├── lib/                  # limits.ts (+ test), query.ts, utils.ts
            ├── styles/shadcn-tailwind.css
            └── test/setup.ts
```

### Từ khung ban đầu đến hiện tại

| Thư mục | Mốc 1 (17/10) | Hiện tại (22/12) | Thêm gì chính |
| --- | ---: | ---: | --- |
| `apps/api/app/core/` | 6 | 12 | catalog, text, security, oauth, storage, mailer |
| `apps/api/app/routers/` | 2 | 15 | auth, me, entries, photos, calendar, pixels, search, shares, feedback, friendships, shared_journals, letters, reminders |
| `apps/api/app/services/` | 1 | 17 | nghiệp vụ từng tài nguyên + `maintenance` (dọn thùng rác) |
| `apps/api/app/schemas/` | 1 | 12 | Pydantic từng tài nguyên |
| `apps/api/app/db/migrations/` | 2 | 17 | m0002–m0016 (share_links, norm, avatar, feedback, deletion_log, sổ chung, thư, nhắc viết…) |
| `apps/api/app/jobs/` | 1 | 6 | purge_accounts, backup_db, backup_photos, blobstore, run |
| `apps/api/tests/` | 9 | 38 | test cho mọi router (gồm truy cập chéo), `jobs/`, `fakes.py` |
| `apps/web/src/features/` | 11 | 134 | landing, share, legal, social, letters, recap + nội dung thật cho các thư mục `.gitkeep` |
| `apps/web/src/components/` | 2 | 47 | `diary/` (icon, ô lịch, ô pixel, ảnh, BottomSheet…), `layout/`, thêm component shadcn |
| `apps/web/src/lib/` | 4 | 32 | date, profile, session, autosave, storage, image, usage, theme… |
| `apps/web/src/routes/` | 4 | 29 | một `<Tên>Page.tsx` cho mỗi màn, `prefetch.ts` |
| `apps/web/e2e/` | 1 | 14 | đăng nhập, nhật ký, tự lưu, ảnh, dòng thời gian, Year in Pixels, tìm kiếm, góp ý, xóa dữ liệu, sổ chung, thư, hướng dẫn |

Thay đổi về **hình dạng** (không chỉ thêm file):
- Thêm thư mục: `apps/web/src/features/{landing,share,legal,social,letters}/`, `components/diary/`, `apps/web/scripts/`,
  `apps/web/src/assets/fonts/`, `apps/api/tests/jobs/`.
- `features/calendar/` vẫn là `.gitkeep`: lịch tháng nằm trong `timeline/` theo thiết kế B8.
- Bỏ khỏi kế hoạch: `routers/export` và tính năng xuất dữ liệu (21/10/2026).
- Thêm vào ngoài kế hoạch ban đầu: chia sẻ một trang (ADR 0005), Thùng rác, chính sách quyền riêng tư, tác vụ sao lưu,
  Mailpit trong `docker-compose.yml`.
- Còn chờ: `apps/api/scripts/seed_demo.py` (B14).

## Lịch sử thay đổi

| Phiên bản | Ngày | Thay đổi |
| --- | --- | --- |
| 1 | 17/10/2026 | Cây đầu tiên trong `Project_Specs.md` mục 5.3 (MongoDB, chia feature) |
| 2 | 17/10/2026 | Tách ra file riêng. Bổ sung file cấu hình, `.claude/`, `docs/adr/`, `apps/api/scripts/` (export OpenAPI, seed), `Dockerfile` (B4), `tests/fakes.py`, `src/api/openapi.json`. Bỏ `seed/` ở gốc. Chốt feature frontend dạng phẳng. Sau hậu kiểm và gợi ý từ `/btw` |
| 3 | 19/10/2026 | Thêm `.claude/settings.json` để cả nhóm dùng chung plugin `taste-skill` (marketplace `Leonxlnx/taste-skill`) và `mattpocock-skills` (`claude-plugins-official`) |
| 4 | 19/10/2026 | Bước 2 (hệ thiết kế Jotly): thêm `components/diary/`, `features/landing/`, `lib/catalog.ts`, `lib/theme.ts`, `routes/DevUiPage.tsx`, `styles/motion.css`; bỏ nhãn (B2) ở `components/layout/` và `public/` |
| 5 | 19/10/2026 | Thiết kế B6: màn Hôm nay (`features/entry/`), 3 bước lần đầu (`features/profile/`), `lib/date.ts` (bỏ nhãn (B3)), `lib/profile.ts`, `routes/TodayPage.tsx`, `routes/OnboardingPage.tsx`; khung app theo B6 |
| 6 | 20/10/2026 | Thiết kế B7: `features/pixels/`, `features/search/` (bỏ `.gitkeep`), chi tiết ngày trong `features/entry/`, Hồ sơ trong `features/profile/` (tách `components/`), `lib/text.ts`, `lib/demo.ts`, `components/ui/dialog`, `alert-dialog`, `components/layout/Avatar.tsx`, `components/diary/PhotoViewer.tsx`; route dev tải lười |
| 7 | 20/10/2026 | Bước 3 (đăng nhập Google, hồ sơ): `core/security.py`, `core/oauth.py`, `core/catalog.py`, `routers/auth.py`, `routers/me.py`, `schemas/users.py`, `services/users.py`, migration `m0002`, `features/auth/`, `routes/LoginPage.tsx`, `lib/session.ts`, `src/test/withMe.tsx`, `e2e/session.ts`; bỏ nhãn (B3); các trang Lần đầu, Hôm nay, Hồ sơ vào bản build |
| 8 | 21/10/2026 | Thiết kế B8–B9 + Chia sẻ (ADR 0005): `features/timeline/` (bỏ `.gitkeep`), `features/share/`, Sửa/Ghi bù trong `features/entry/` (tách `components/`), `PhotoUploader`, `lib/image.ts` (bỏ nhãn (B7)), `lib/online.ts`, `OfflineBanner`, `PageStates`, `GoogleMark` (thay ô giữ chỗ logo Google), `routes/ErrorPage.tsx` và các trang dev mới; backend `shares` (router, service, schema, migration `m0003`); `core/logging.py` che token; `scripts/export_openapi.py` sửa lỗi in trên console Windows |
| 9 | 21/10/2026 | Thiết kế B10 (điện thoại), B5-Landing-Signed, B8-Timeline-Today, chuyển động dịu lại: `components/diary/BottomSheet.tsx`, `DayPeek.tsx`, `components/layout/PlainFrame.tsx`, `components/ui/dropdown-menu.tsx`, `features/landing/AccountMenu.tsx`, `useHomeSummary.ts`, `features/timeline/TodayPrompt.tsx`, `WritingNotebook.tsx`, `useQuickScore.ts`, `features/entry/useIsPhone.ts`, `features/profile/components/sheet.ts` (hai file sau đã bỏ ở phiên bản 10); route `*` ra ngoài AppShell; `handle.phoneChrome` cho các route có khung điện thoại riêng |
| 10 | 21/10/2026 | Làm theo báo cáo rà thiết kế: `components/diary/Toast.tsx` mới, `BottomSheet` dùng chung cả app; bỏ `features/profile/components/sheet.ts`, `features/share/components/Toast.tsx`, `features/entry/useIsPhone.ts`; thêm `features/profile/confirm.ts`, `useJournalData.ts`, `features/entry/useRecentDays.ts`, `useFrequentSubIcons.ts`, `features/search/Search.test.tsx`; route trong app tải lười |
| 11 | 21/10/2026 | Bước 5 (backend): `routers/entries.py`, `services/entries.py`, `schemas/entries.py`, `core/text.py` (bỏ nhãn (B5)), migration `m0004_entries_icon_set_norm.py` |
| 12 | 21/10/2026 | Bước 5 (web): `features/entry/entries.ts`, `src/test/demoApi.ts`; bỏ `features/entry/localDays.ts`; Trang ngày, Sửa, Ghi bù, Chia sẻ vào bản build |
| 13 | 21/10/2026 | Bước 6: `lib/autosave.ts`, `lib/storage.ts` (bỏ nhãn (B6)), `features/entry/useAutosave.ts`, `features/entry/components/ConflictDialog.tsx`, `components/diary/SyncStatus.tsx`, `e2e/autosave.spec.ts`; thư viện `idb`, `fake-indexeddb` (test) |
| 14 | 23/10/2026 | Màu cờ tùy chỉnh (Q6): migration `m0005_user_custom_flag_colors.py`, `features/profile/components/CustomFlagColors.tsx`, `components/diary/FlagPicker.test.tsx` |
| 15 | 23/10/2026 | Bước 7 (ảnh): `core/storage.py`, `routers/photos.py`, `schemas/photos.py`, `services/photos.py`, `tests/fakes.py` (bỏ nhãn (B7)), migration `m0006_user_avatar_key.py`, `tests/api/test_photos.py`; web: `features/entry/uploadPhoto.ts` (thay hàm giả), `uploadPhoto.test.ts`, `e2e/photos.spec.ts`; thư viện `boto3`, `browser-image-compression`, `heic-to` (tải lười) |
| 16 | 23/10/2026 | Bước 8 (dòng thời gian): `GET /entries?month` trong `routers|services|schemas/entries.py`; web `features/timeline/useMonth.ts`, `useQuickScore.ts` dùng API thật, `TimelinePage` vào bản build; `e2e/timeline.spec.ts` |
| 17 | 23/10/2026 | Bước 9 (lịch + thống kê tháng): `routers|schemas|services/calendar.py` (bỏ nhãn (B9)), `tests/api/test_calendar.py`; web `features/timeline/useCalendar.ts`; dải 7 ngày ở Hôm nay đọc `/calendar` |
| 18 | 23/10/2026 | Bước 10 (Year in Pixels): `routers|schemas|services/pixels.py` (bỏ nhãn (B10)), `tests/api/test_pixels.py`; web `features/pixels/usePixels.ts` dùng API, `PixelsPage` vào bản build; `e2e/pixels.spec.ts` |
| 19 | 23/10/2026 | Year in Pixels tô theo màu cờ (tùy chọn): `features/pixels/ColorByFlag.tsx`, `useColorBy.ts` |
| 20 | 23/10/2026 | Bước 11 (tìm kiếm): `routers|schemas|services/search.py` (bỏ nhãn (B11)), migration `m0007_entries_norm_backfill.py`, `tests/api/test_search.py`; web `features/search/useSearch.ts` dùng API, bỏ `searchEntries.test.ts` (tìm ở backend), `SearchPage` vào bản build (không còn route dev nào ngoài /dev/ui); `e2e/search.spec.ts` |
| 21 | 23/10/2026 | Bỏ dữ liệu mẫu ở "sub icon hay dùng" (`GET /sub-icons/top`, `features/entry/useFrequentSubIcons.ts`) và tóm tắt trang chủ (`features/landing/useHomeSummary.ts` đọc `GET /calendar`) |
| 22 | 23/10/2026 | Bước 12 (góp ý): `core/mailer.py`, `routers|schemas|services/feedback.py` (bỏ nhãn (B12) ở feedback), migration `m0008_feedback_emailed_at.py`, `tests/api/test_feedback.py`; web `features/feedback/` (bỏ `.gitkeep`), `e2e/feedback.spec.ts`; Mailpit trong `docker-compose.yml` |
| 23 | 24/10/2026 | Bước 12 (xóa dữ liệu/tài khoản): `schemas|services/account.py`, `app/jobs/__init__.py`, `app/jobs/purge_accounts.py`, `tests/api/test_account.py`; `core/storage.py` thêm `list_keys`/`delete_prefix`; web `features/profile/useJournalData.ts` dùng API, `DeleteData.test.tsx`, `e2e/account.spec.ts` |
| 24 | 24/10/2026 | Bổ sung xóa dữ liệu: migration `m0009_deletion_log.py` (collection `deletion_log`), `core/mailer.py` + cấu hình SMTP + Mailpit (chép nguyên từ nhánh góp ý), `features/entry/Trash.tsx`, `Trash.test.tsx`, `routes/TrashPage.tsx` |
| 25 | 24/10/2026 | Bước 13 (vận hành, phần làm được ở local): `core/observability.py`, `services/maintenance.py`, `app/jobs/run.py`, `backup_db.py`, `backup_photos.py`, `blobstore.py` (bỏ nhãn (B13) ở `jobs/`), `tests/jobs/`, `tests/unit/test_observability.py`, `test_storage.py`; thư viện `sentry-sdk`, `@sentry/react`; web `lib/sentry.ts`, `lib/analytics.ts`, `lib/usage.ts` (+ test), `features/profile/components/StorageUsage.tsx` |
| 26 | 24/10/2026 | Tạm gỡ Sentry và Umami (sẽ thêm lại sau): xóa `core/observability.py`, `tests/unit/test_observability.py`, web `lib/sentry.ts`, `lib/analytics.ts` (+ test); bỏ thư viện `sentry-sdk`, `@sentry/react` |
| 27 | 24/10/2026 | Bước 14 (hiệu năng): `apps/web/scripts/subset_fonts.py`, `src/assets/fonts/` (font tự host + OFL), `src/styles/fonts.css`, `src/routes/prefetch.ts` (+ test); bỏ `@fontsource/be-vietnam-pro`, `@fontsource/young-serif`; trang chủ và /login tải lười |
| 28 | 24/10/2026 | Bước 14 (chính sách quyền riêng tư): `features/legal/PrivacyPolicy.tsx` (+ test), `routes/PrivacyPage.tsx` (/privacy); link "Chính sách quyền riêng tư" ở Landing, đăng nhập, Hồ sơ, trang chia sẻ trỏ tới /privacy |
| 29 | 24/10/2026 | Rà soát tài liệu so với code: viết lại `README.md`, `apps/api/.env.example`, `apps/web/.env.example`; `docker-compose.yml` tạo thêm bucket `dailydiary-backups`; bỏ `features/auth/.gitkeep`; sửa mô tả `entry/`, `lib/image.ts` trong cây |
| 30 | 25/10/2026 | Thêm mục "Khung dự án ban đầu" (mốc 0 `e06edd2`, mốc 1 `f8b1097`) và bảng so sánh với hiện tại; đổi tên mục cây thành "Cây thư mục hiện tại" |
| 31 | 25/10/2026 | Bước 14 (triển khai): `docs/Deploy.md`, `apps/api/Dockerfile` (bỏ nhãn (B4)), `.dockerignore` ở gốc repo (ngữ cảnh build là gốc), `render.yaml`, `.github/workflows/jobs.yml`, `apps/web/public/_headers`; `core/security.py` thêm `SecurityHeadersMiddleware`, `tests/api/test_security_headers.py` |
| 32 | 25/10/2026 | Viết lại `Project_Specs.md` (bản 2.0) chỉ mô tả hệ thống hiện tại; tách bối cảnh, lộ trình, kiếm tiền, rủi ro, ý tưởng, nhật ký quyết định sang `docs/Roadmap.md` |
| 33 | 29/10/2026 | Chuyển backend production từ Render sang máy cá nhân: thêm `docker-compose.prod.yml` (API; tunnel là dịch vụ Windows cloudflared, không nằm trong compose); `render.yaml` giữ lại nhưng không dùng |
| 34 | 30/10/2026 | Chốt bản 1.0: thêm `docs/Backlog.md` (việc tồn đọng); viết lại `README.md`, cập nhật `Deploy.md`, `Project_Specs.md`, `MVP_Plan.md`, `Roadmap.md` theo hạ tầng mới (API trên máy cá nhân, Pages Direct Upload) |
| 35 | 02/11/2026 | Lịch `jobs.yml`: mỗi lần chạy làm đủ 4 tác vụ, sao lưu dùng `--if-due` (hạn tính theo kho sao lưu, mốc ảnh ở `state/backup_photos.json` trên B2); thêm `tests/unit/test_config.py` (Settings cắt khoảng trắng) |
| 36 | 06/11/2026 | Dựng lại nền giao diện theo canvas hệ thiết kế 1.1 (nhánh `feat/ui-redesign2`): font Commissioner biến thiên thay Be Vietnam Pro + Lora (`assets/fonts/commissioner-vi.woff2`, `OFL-Commissioner.txt`; bỏ `be-vietnam-pro-*.woff2`, `OFL-BeVietnamPro.txt`, thư viện `@fontsource/lora`); thêm `components/ui/card.tsx`, `segmented.tsx`, `components/diary/Stamp.tsx`, `DayMorph.tsx`, `lib/motion.ts`, `lib/flyTo.ts`; `lib/theme.ts` thêm chế độ Theo giờ; lượt 2: `components/diary/NotebookPage.tsx` (thay `features/share/components/NotebookPage.tsx` và khung chép cục bộ ở search, pixels, entry), `features/entry/components/DayClock.tsx`, `MonthStrip.tsx` (thay `RecentDays.tsx`) |
| 37 | 06/11/2026 | Thêm `project-map/` (có trong `.gitignore`): trang Vite + React minh họa mối liên hệ giữa các thành phần và công cụ ngoài, giải thích kiểu cho bé 5 tuổi; không thuộc bản build, không nằm trong CI |
| 38 | 07/11/2026 | Thêm `lib/serverWake.ts` (+ test) và `components/layout/WakingBanner.tsx`: báo "Đang đánh thức máy chủ…" khi API ở gói miễn phí ngủ dậy; `api/client.ts` bọc fetch bằng `trackedFetch`; `Login.tsx` chờ máy chủ thức trước khi sang Google. `Deploy.md` mục 6 thêm cách giữ API không ngủ bằng Cloudflare Worker cron (cấu hình trên dashboard, không có file trong repo) |
| 39 | 08/11/2026 | Thêm tiếng Anh cho giao diện web (ADR 0006): `src/locales/` (`vi/`, `en/`, `shape.ts`, `i18next.d.ts`), `lib/i18n.ts` (+ test), `lib/rich.tsx`, thư viện `i18next`, `react-i18next`; `lib/date.ts` lấy tên thứ, tháng từ bản dịch; ô chọn ngôn ngữ ở Landing và Hồ sơ hoạt động |
| 40 | 12/11/2026 | Giai đoạn 0 của tính năng xã hội (ADR 0007): thêm `docs/Social_Plan.md` (kế hoạch: bạn bè, mã bạn, sổ chung 1–1, chuỗi ấm + badge đồng bộ, 3 collection mới `shared_journals`/`shared_entries`/`friendships`, trần 20 bạn/10 sổ ở `beta`/`free`), `docs/adr/0007-shared-journal.md` (thay thế một phần [ADR 0005](adr/0005-share-in-mvp.md)); cập nhật `adr/README.md`, `Project_Specs.md` (F-11, §2, §4.1, §5.4, §5.5), `Roadmap.md` (§1.2, §2, §3.2, §6), `MVP_Plan.md`, `Backlog.md` |
| 41 | 16/11/2026 | Giai đoạn 1 frontend Social: thêm `features/social/` (mã bạn, bạn bè, yêu cầu, sổ chung, form mục chung, feed, ảnh presigned ≤ giới hạn), route `/social`, tab điều hướng, i18n `social.ts`, test UI; cập nhật OpenAPI type collision cho `features/share/shares.ts`. |
| 42 | 22/11/2026 | GĐ2 giữ chân: Ngày này năm trước (`lib/date.ts` `sameDayLastYear`, thẻ ở `features/timeline/`) + Thư gửi tương lai: backend (`routers/services/schemas/letters.py`, collection `letters` + migration `m0012_letters.py`, xóa dữ liệu dọn thư), web `features/letters/` (form + danh sách, niêm phong/đến hạn), route `/profile/letters`, i18n `letters.ts` (vi+en), lỗi `LETTER_*` trong `errors.ts`, mock API letters trong `test/withMe.tsx`; tái sinh `openapi.json` + `schema.d.ts` |
| 43 | 23/11/2026 | Trang Social gom 2 cụm thành một khối liền (`SocialPage.tsx`); hủy kết bạn (`DELETE /friends/{friend_id}/friendship`, menu ⋯ ở `FriendRow`); mở lại sổ sau khi kết thúc = sổ mới `generation` + 1, tối đa `journals_per_pair_max` (`shared/limits.json`) mỗi cặp: migration `m0013_journal_generation.py` (đổi unique `member_key` → `(member_key, generation)`, unique lời mời chỉ áp cho lời mời đang chờ); kết thúc sổ không còn hủy kết bạn; tái sinh `openapi.json` + `schema.d.ts` |
| 44 | 27/11/2026 | Đồng bộ cây với code (không đổi cấu trúc): thêm tên router/service/schema/migration của F-11 và thư gửi tương lai |
| 45 | 10/12/2026 | e2e cho tính năng xã hội: `apps/web/e2e/social.spec.ts` (kết bạn bằng mã, mở sổ chung, mục chung, nhật ký riêng không lộ) và `e2e/letters.spec.ts` (thư niêm phong, 1 thư/ngày); không đổi cấu trúc |
| 46 | 10/12/2026 | Đo chỉ số beta (Roadmap §1.3): `apps/api/scripts/metrics.py` (chỉ đọc, không in dữ liệu cá nhân) + `tests/jobs/test_metrics.py`; không đổi cấu trúc |
| 47 | 21/12/2026 | Làm theo UX audit (giữ chân, người mới): nhắc viết qua email (ADR 0008) — migration `m0014_user_reminder.py`, `services/reminders.py`, tác vụ `send_reminders` trong `jobs/run.py` + `jobs.yml`, `tests/jobs/test_reminders.py`; web `features/profile/components/ReminderField.tsx`, `features/entry/components/FirstVisitGuide.tsx`, tách `features/timeline/LastYearCard.tsx` (dùng ở Hôm nay); `docs/adr/0008-email-reminder.md`; tái sinh `openapi.json` + `schema.d.ts` |
| 48 | 21/12/2026 | Link tắt nhắc viết một chạm trong email (ADR 0008): migration `m0015_user_reminder_token.py`, `routers/reminders.py` (`POST /public/reminders/{token}/off`), web `features/profile/ReminderOff.tsx` + `routes/ReminderOffPage.tsx` (route `/r/:token`, ngoài khung app); tái sinh `openapi.json` + `schema.d.ts` |
| 49 | 21/12/2026 | Gỡ bản trang chủ đã đăng nhập (đã chuyển `/` → `/today`): bỏ `features/landing/AccountMenu.tsx`, `useHomeSummary.ts`; `Landing`, `OneTapDemo`, `LookBack` chỉ còn bản cho khách; bỏ khóa i18n `landing:account.*`, `greeting.*` và các khóa chỉ dùng cho bản đăng nhập |
| 50 | 22/12/2026 | Màn Hôm nay làm lại khoảnh khắc chấm điểm: `features/entry/components/WeekStrip.tsx` (7 ngày + chuỗi) thay `MonthStrip.tsx`; thêm `lib/flyTo.test.ts` |
| 51 | 22/12/2026 | Nhắc viết thưa dần rồi dừng, báo thư gửi tương lai tới ngày mở: migration `m0016_letter_notified_on.py`, web `features/letters/LetterNotice.tsx`, `lettersSeen.ts` (+ test) |
| 52 | 22/12/2026 | Con dấu ở màn Hôm nay đóng tại chỗ, không bay nữa: xóa `lib/flyTo.ts`, `lib/flyTo.test.ts` |
| 53 | 22/12/2026 | Hướng dẫn từng bước cho người mới: `features/entry/components/GuideTour.tsx` + `features/entry/tour.ts` thay `FirstVisitGuide.tsx`, `e2e/tour.spec.ts`; biểu tượng app trong `public/` (`app-icon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest`); logo dẫn về trang giới thiệu |
| 54 | 22/12/2026 | Đồng bộ tài liệu với code sau PR #21–#24 (logo mầm chữ J): cập nhật cây và bảng đếm; không đổi cấu trúc |
| 55 | 22/12/2026 | Hướng dẫn cho người mới có phóng màn hình: thêm `features/entry/tour.test.ts`; không thêm thư mục |
| 56 | 23/12/2026 | Tổng kết tháng/năm kiểu kệ sổ (đợt 1): `features/recap/`, `routes/MonthBookPage.tsx` (`/timeline/:month`), `locales/*/recap.ts`; dùng API sẵn có |
| 57 | 23/12/2026 | Web cài được lên màn hình chính (ADR 0009): sửa `public/manifest.webmanifest`, `index.html`; không thêm thư mục |
| 58 | 24/12/2026 | Mở app khi mất mạng + báo bản mới (ADR 0009): `src/sw.js`, `lib/{offline,pendingDrafts,appUpdate}.ts`, `features/entry/OfflineToday.tsx`, `components/HeldDraftNotice.tsx` (+ test), `features/auth/useNeedsNetwork.ts`, `components/layout/UpdatePrompt.tsx`; không thêm thư mục |
| 59 | 24/12/2026 | Lời mời cài (ADR 0009): thêm thư mục `features/install/`, `lib/install.ts`, `locales/*/install.ts`; phiên bản app 0.2.0 lấy từ `package.json`, hiện ở Hồ sơ |
| 60 | 24/12/2026 | Sửa trang trắng sau khi đăng bản mới: thêm `apps/web/public/assets/404.html`, file build chuyển sang `dist/assets/v2/` |
| 61 | 24/12/2026 | Thêm `docs/LAW.md`: yêu cầu của Google Play và luật dữ liệu, an ninh mạng, mạng xã hội Việt Nam |
| 62 | 24/12/2026 | Lưu và chia sẻ ảnh bìa tháng (kệ sổ, đợt 2): `features/recap/{CoverImageDialog.tsx,coverImage.ts,tiles.ts}`; không thêm thư mục |
| 63 | 24/12/2026 | Sửa lỗi đổi bộ icon chậm và bị kẹt: `features/profile/useIconSetChoice.ts` (+ test), `components/SaveError.tsx`; không thêm thư mục |
| 64 | 25/12/2026 | App đã cài hỏi lại tài khoản ở lần mở đầu: `features/auth/AccountGate.tsx` (+ test), `AccountRow.tsx` (tách từ `Login.tsx`); không thêm thư mục |
| 65 | 25/12/2026 | Trang tải `/tai` và cài trên Windows (ADR 0009): `features/install/{InstallPage,InstallSteps}.tsx` (+ test), `public/{qr-tai.svg,og.png}`; không thêm thư mục |
| 66 | 25/12/2026 | Phần tải trên trang chủ bản máy tính: `features/install/DesktopDownloads.tsx`; không thêm thư mục |
