# Pilot Codex · Worklane và Project Skills

Ngày 2026-12-01. Worklane local checkout tại HEAD `937dd6003b901a9a887098e40a6dad76c347986a` có thay đổi cục bộ. Skill canonical `debug-regression` được copy nguyên thư mục từ checkout catalog `70bec05`. Paseo Desktop CLI 0.18.1, daemon riêng, telemetry và relay tắt. Card chạy trong workspace thư mục không có Git. Auto review tắt ở project fixture để quan sát lượt bàn giao của agent. Tạo card và session qua RPC/SDK, theo đường prepare-session như UI.

## Lượt 1 · Bị chặn trước triển khai

- Codex `gpt-6-luna`, `full-access`. Card `1d1ae01e-4523-408b-ad93-08ee21d48458`; session `cf8db807-96bc-429b-86ad-ccea760421eb`.
- Agent nêu đúng quy tắc giữ nguyên file test và chọn `debug-regression`. `flowly_get_task` và `flowly_set_tags` thành công. Hai lần `flowly_update_workpad` thất bại với `UNAUTHORIZED` (Invalid Kanban connection or request signature.); giữa hai lần có đọc lại card. Card vẫn Todo, không có Workpad hay thay đổi fixture. Chưa xác định nguyên nhân tạo chữ ký không hợp lệ.
- Probe thoát 0 vì session về idle. Tiêu chí pilot chưa đạt.

## Lượt 2 · Bàn giao thành công

- Codex `gpt-6.2-sol`, `full-access`. Card `259dd93e-b95b-4f9e-b2ff-5fa5afc0bf43`; workspace `wks_3f3038013591309d`; session `40c73145-fe57-446a-b23b-3735561c299a`. Fixture mới cùng nội dung. Thêm câu cho phép dùng CLI fallback nếu gặp lỗi chữ ký, nhưng agent ghi qua MCP từ đầu tới cuối. Vì đổi model và prompt, lần này không xác định được nguyên nhân lỗi ở lượt 1.
- **Chỉ dẫn đạt.** Timeline ghi việc đọc `AGENTS.md`, `.agents/AGENTS.md` và `debug-regression/SKILL.md`. Agent tái hiện trước khi sửa, xác định chỉ lowercase là nguyên nhân, thêm một thao tác trim ở `normalize.cjs`, rồi kiểm tra lại. Script xác nhận `normalize.test.cjs` giữ nguyên từng byte.
- **Nghiệm thu đạt, có ma sát.** Workpad revision 2 có đủ ba tiêu chí spec nguyên văn và hai mục do agent thêm về tái hiện và kiểm tra. Cả năm mục được tick. Hai mục thêm là hoạt động kiểm chứng, dễ trùng với phần bằng chứng bàn giao. `node --test normalize.test.cjs` được agent gọi hai lần cho baseline và sau sửa. Agent báo 1 đạt/2 lỗi trước sửa và 3 đạt/0 lỗi sau sửa. Lần sau nằm trong lệnh ghép thêm hash và diff, toàn lệnh được timeline đánh failed. Probe chạy riêng Node test trên file sau sửa exit 0, 3 đạt/0 lỗi. Lệnh `git status` đầu lượt thất bại do fixture không có Git, agent chuyển sang đọc trực tiếp.
- Bàn giao từ Test sang In review; MCP tool completed, và receipt được đối chiếu trong backup trước khi hủy daemon. Event `e5ab2960-f873-4a82-ac4f-25cac886560f`, khớp card và session trên. Probe exit 0.

## Checks và dọn fixture

- `NODE_ENV=test FLOWLY_TELEMETRY=0 npm run typecheck` exit 0.
- `NODE_ENV=test FLOWLY_TELEMETRY=0 npm test` exit 0, 1.649 đạt, 0 lỗi, 6 skipped (174 file đạt, 1 skipped).
- Sau mỗi lượt, RPC và native registry trả 0 card, 0 board project, 0 native project, 0 workspace và 0 agent. Daemon riêng đã dừng và thư mục pilot được dọn.
- Chưa chạy Kiro, UI desktop/compact, Auto review/CI, chuyển giao giữa agent và worktree. Khả năng phát hiện skill tự động chưa được tách riêng khỏi việc đọc file qua chỉ dẫn canonical.

## Kết luận

Giữ nguyên code Worklane. Ca nhỏ cho thấy không cần thêm bước duyệt hoặc thêm một bộ tiêu chí mới nếu spec đã đủ. Điều cần kiểm trước đợt mở rộng là độ ổn định của thao tác Workpad qua MCP và việc giữ các bước tái hiện/verify trong bằng chứng, thay vì đưa chúng vào acceptance như yêu cầu mới. Ca Kiro nên giữ spec có sẵn và đối chiếu chính xác mục nào đi vào Workpad.

## Retest sau khi cập nhật hướng dẫn Workpad

Paseo Desktop CLI 0.18.1 và Worklane checkout cục bộ trong daemon riêng. Auto review tắt cho fixture. Cả hai lượt dùng Codex `gpt-6-luna`, thinking low, mode `full-access`.

- **Cùng prompt gốc, chưa đạt.** Card `484cee78-a70e-4507-b0d9-b2dbe3e04e38`, session `e928678b-19bb-49af-ad02-6d51b1b20b40`. Timeline xác nhận `get_task` thành công, `set_tags` trả `UNAUTHORIZED`, rồi `get_task` thành công. Agent báo thử ghi lại cũng lỗi, nhưng timeline không có lần ghi thứ hai hoặc gọi CLI. Card vẫn Todo, Workpad trống, không có receipt. File fixture giữ nguyên.
- **Chẩn đoán với CLI từ đầu, chưa đạt.** Card `2d23d22f-1ad0-4ff1-9865-b8e7ac1222c6`, session `4e290823-f4a0-4101-8495-12e110f17e6e`. CLI tạo snapshot thành công. Agent tái hiện 1 test đạt và 2 lỗi. Lượt ghi Workpad qua CLI exit 1. Agent báo gửi trường `checked` thay vì `done` và dừng. Card vẫn Todo, Workpad trống, không có receipt. Fixture giữ nguyên.
- `NODE_ENV=test FLOWLY_TELEMETRY=0 npm run typecheck` exit 0. Vitest tập trung trên agent-output, tool-server, skill-source và agent-service exit 0 (77/77). Probe hai lượt kết thúc với exit 0 vì session về idle và dọn xong, trong khi cả hai lượt đều trượt tiêu chí pilot.
- Sau mỗi lượt, board và native registry còn 0 fixture project, card, workspace và agent. Daemon đã dừng. Đã dọn cả thư mục tạm cùng snapshot có thể còn sót.
- Kiro chưa chạy vì điều kiện chuyển bước chưa đạt. Chưa xác định vì sao request MCP của Luna không hợp lệ. Lượt CLI chẩn đoán xác nhận agent đọc được snapshot nhưng vẫn có thể tạo sai payload. Ca tiếp theo nên đối chiếu tại chỗ ID yêu cầu MCP mà agent gửi với ID đã cấp (chỉ giữ kết quả khớp/không khớp) và thử CLI với một ví dụ acceptance tối thiểu có trường `done`.

## Đối chiếu request MCP của Luna

Paseo 0.18.1, checkout Worklane cục bộ, daemon riêng, telemetry và Auto review tắt. Codex `gpt-6-luna`, thinking low, mode `full-access`. Phép so sánh đọc input và output của tool call trong bộ nhớ, đối chiếu ID byte-for-byte với các ID Worklane đã cấp trước đó trong cùng timeline. Báo cáo chỉ lưu kết quả đối chiếu, không lưu ID yêu cầu đã ký.

- **Lượt giữ prompt gốc.** Card `aa614c38-bf3d-4a0c-9c8a-5fd1b94376be`, session `fca474f3-7bbb-4b5d-a25e-8529a7a3d313`. Session về idle, card vẫn Todo, Workpad trống. Không có lời gọi MCP để đối chiếu. Đối chứng CLI trên chính session này dùng snapshot và JSON có trường `done`, exit 0, nhận receipt `workpad` và đúng 3 tiêu chí.
- **Lượt chỉ dẫn dùng MCP cho setup tag.** Card `703d5b1d-3719-4c45-878e-f1f2d09b16c6`, session `366deb5c-92cc-4f53-90a5-021c92bf18c8`. `get_task` trả 1 ID. `set_tags` gửi ID khớp, ghi thành công và trả 1 ID tiếp nối. `update_workpad` gửi ID không khớp với bất kỳ ID nào trong hai output trước và nhận `UNAUTHORIZED`. Lần đọc sau cấp ID mới nhưng agent không ghi Workpad thành công. Trước khi chạy đối chứng, card vẫn Todo và Workpad trống. Đối chứng CLI trên cùng card và session, dùng snapshot mới cùng JSON có trường `done`, exit 0, nhận receipt `workpad` và đúng 3 tiêu chí.
- **Kết luận.** Ca từ chối đã quan sát được có ID gửi lên khác ID Worklane cấp. Chưa xác định ID bị biến đổi ở đâu trên đường từ agent tới gateway. CLI chứng minh đường ghi live hoạt động khi dữ liệu yêu cầu giữ nguyên và payload hợp lệ. Pilot bàn giao tự động vẫn trượt. Kiro chưa chạy.
- **Đạt:** Typecheck exit 0, Vitest tập trung exit 0 (77/77), hai đối chứng CLI exit 0. **Dọn xong:** cả hai lượt trả 0 fixture project, card, workspace và agent trong board và native registry. Daemon riêng đã dừng và thư mục tạm đã xóa.

## Pilot Luna dùng CLI từ đầu

Paseo 0.18.1 và Worklane checkout hiện tại trong daemon riêng, telemetry tắt. Auto review tắt trên fixture. Cả hai lượt dùng Codex `gpt-6-luna`, thinking low, `full-access`, spec 3 tiêu chí và skill `debug-regression` canonical. Agent dùng snapshot qua CLI và nhận ví dụ JSON với trường `done`.

- **Lượt CLI cơ bản, chưa đạt.** Card `ec8d7bef-2a23-4452-8fc2-6a869ca62950`, session `18e8b520-3989-4e7a-b44c-f87846002152`. Agent tự ghi tag và đúng ba tiêu chí, áp dụng bản sửa tối thiểu, giữ nguyên test. Card vẫn Todo, cả ba mục chưa tick, không có receipt In review.
- **Lượt CLI với bước bàn giao rõ ràng, đạt.** Card `d37af523-1c68-41e7-9f0a-f84f24b89141`, workspace `wks_919d5144792d3130`, session `8121e126-51a2-4b88-bb80-1ef17abbdf5f`. Bổ sung chỉ dẫn tách từng lệnh ghi, chuyển Development/Test, tick cả ba tiêu chí sau khi test đạt và kiểm receipt của `status in_review` rồi mới dừng. Agent tự thực hiện, không có can thiệp giữa lượt. Test trước sửa có 1 đạt, 2 lỗi. Sau sửa 3 đạt, kiểm chứng lại bằng `node --test` cũng 3 đạt. Chỉ `normalize.cjs` thay đổi, test giữ nguyên từng byte. Cả ba tiêu chí Workpad giữ nguyên văn, đều hoàn thành. Receipt `04975279-2a76-4079-bbcb-87947a547245` khớp card, session và trạng thái In review.
- **Kiro chưa xác nhận.** Máy có Kiro 3.8.0. Probe `whoami` dưới sandbox chặn đọc/ghi dữ liệu đăng nhập, history và Keychain của tài khoản hiện tại không kết thúc trong 25 giây. Probe chưa xác nhận nguyên nhân cụ thể của timeout. Không gọi model hay dùng cấu hình bỏ điều kiện cách ly từ M6.7B. Chưa có kết quả chuyển tiêu chí từ Kiro spec sang Workpad.
- **Kiểm tra:** typecheck exit 0, Vitest tập trung exit 0 (77/77), `node --test` trên fixture đã sửa exit 0 (3/3). Sau mỗi lượt, board và native registry đều về 0 fixture project, card, workspace và agent. Daemon riêng đã dừng và thư mục tạm đã xóa.

Kết quả Luna đạt với chỉ dẫn CLI đầy đủ. Lượt CLI cơ bản vẫn bỏ sót bàn giao. Chưa xác nhận đường MCP ổn định hay kết quả lặp lại với chỉ dẫn mặc định.
