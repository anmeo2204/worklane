# Baseline Flowly Auto Review — 2026-12-01

Upstream commit `937dd6003b901a9a887098e40a6dad76c347986a` trên nhánh `feat/local-workflow`. Cài plugin từ checkout vào Paseo 0.18.1 cô lập, telemetry tắt. Card chạy trong worktree của clone tạm. Bằng chứng lấy qua RPC board và timeline.

- Project Flowly `da7cabd4-1e9d-4a84-9ca0-07806b23674f`, project Paseo `prj_ded96d2c3bcd6bf5`.
- Card `dd58b002-0bf7-43b4-9a03-99161e0808de`, workspace `wks_c1bacc7e34c6117b`.
- Worker `bb1e5633-79d6-4f29-8480-7352983fa3a1`, Codex GPT-6 Luna, Full Access.

## Đạt

- `npm run typecheck` exit 0. `npm test` exit 0, 1.649 pass, 6 skipped (174 file pass, 1 skipped). Cả hai chạy trên checkout với `NODE_ENV=test FLOWLY_TELEMETRY=0`.
- Auto Review bật sẵn khi tạo project. Worker sửa Workpad, giao qua MCP Flowly và đưa card vào In review. Board đợi lượt worker kết thúc rồi mới bắt đầu review.
- Lúc 10:32:39 (UTC+7), lệnh cấu hình `node --test qa-flowly.test.cjs` exit 1, 1 pass và 1 fail do thiếu trim. Board tự trả về Development. Timeline của worker có đúng một user message bắt đầu bằng `[Flowly auto review · rework 1/2]`.
- Cùng worker sửa, chuyển card sang Test, chạy lệnh nghiệm thu (2 pass, exit 0), cập nhật Workpad 4/4 và giao lại. File test giữ nguyên. Lúc 10:34:35, vòng hai pass cả lệnh nghiệm thu lẫn `Does what you asked`. Card ở In review. Ghi chú giao việc có số test, exit code và điều kiện còn thiếu để mở PR.
- Probe thành công exit 0. Sau khi dọn, board và native registry đều trả 0 project, card, workspace và agent trong daemon cô lập. Daemon đã dừng.

## Lỗi và can thiệp

- Hai lần khởi tạo fixture trước lượt thành công đã được dọn. Lần đầu script đọc nhầm trường vị trí worktree. Lần sau tài khoản từ chối GPT-5.4. Lượt kiểm dùng GPT-6 Luna, model do Paseo liệt kê.
- Lần review đầu chạy thêm ba lệnh ở chế độ observing do Flowly dò. Typecheck pass, Tests và make check fail trong fixture. Theo kết quả worker đọc, Vitest không nhận file dùng Node test runner và một số check con không tìm được Vitest ở đường dẫn dự kiến. Review ghi lệnh nghiệm thu cấu hình thủ công là lý do trả card.
- Giữa hai lần giao có **một lần điều chỉnh cấu hình fixture**, tạm dừng ba lệnh observing trước review vòng hai. Có **0 lần nhắn lại, kéo card hoặc duyệt quyền thủ công** giữa hai lần giao. Full Access đã được chọn lúc tạo session. Còn **một quyết định về quyền và đích ghi** để mở PR.

## Chưa chạy

- Commit, push, mở PR, CI và branch protection trên repo được phép ghi. Đã kiểm ghi chú bàn giao chứng cứ. Chưa kiểm đường Needs you do hệ thống kích hoạt.
- Giao diện desktop/compact, chọn provider hoặc duyệt quyền bằng UI, và giữ kết quả review qua reload. Board và timeline trong báo cáo được xác minh qua daemon.

## Tùy chỉnh đề xuất

Ưu tiên **Duyệt và chạy** để người giao việc xác nhận nội dung card và provider trước khi tạo session. Vòng nhận feedback, sửa và giao lại đã chạy bằng Flowly upstream. Trước khi thay đổi cách hiển thị chứng cứ, thử một card có repo được phép ghi để xem PR và kết quả CI xuất hiện thế nào trên card hiện tại.
