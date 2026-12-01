# Bàn giao sang project Flowly

## Mục tiêu

Giao việc một lần từ card và để agent chạy tới lúc có kết quả review hoặc cần quyết định. Đích thử nghiệm là một PR có bằng chứng test. Mỗi card độc lập có thể đi hết vòng làm, kiểm, sửa và bàn giao trong workspace riêng.

Người dùng sẽ tự thêm checkout Flowly vào Paseo rồi tiếp tục thảo luận trong project mới. Đây là tài liệu bàn giao để chốt bước đầu tiên của dự án.

## Quyết định đã chốt

- Phát triển từ Flowly upstream, giữ đường theo dõi bản gốc.
- Làm từng bước. Trước tiên lấy Flowly nguyên bản làm mốc để biết phần nào đã đáp ứng quy trình thực tế, rồi chọn thay đổi đầu tiên.
- Checkout tại `/Volumes/Work/alvenix/projects/flowly`, nhánh `feat/local-workflow` tạo từ `origin/main` tại `937dd60`. Remote `origin` trỏ về `https://github.com/JasprW/flowly.git`. Chưa sửa code tính năng, commit, push hay cài plugin Flowly trong lượt bàn giao.
- Để xem cập nhật, chạy `git fetch origin` rồi `git log --oneline HEAD..origin/main` trong repo Flowly. Xem thay đổi trước khi tích hợp vào nhánh phát triển.

## Vì sao thử Flowly native trước

Đánh giá ban đầu cho thấy Cursor và Codex có sẵn plan hoặc subagent, worktree và review. Claude Code có Agent Teams với task list và quality hooks. Kiro Workflows và Antigravity Dynamic Workflows bao phủ sâu hơn ở stage, reviewer độc lập và vòng sửa rồi kiểm lại. Do đó, yêu cầu chạy liên tục tới lúc bàn giao có thể đáp ứng bằng các workflow native.

Sau khi đọc Flowly upstream, hướng ưu tiên đổi từ tích hợp Kiro Workflow sang thử **Flowly Auto Review với một session Paseo làm worker**. Flowly có vòng làm, review và trả việc tự động ở cấp card, trong khi vẫn cho chọn provider qua Paseo. [Flowly upstream](https://github.com/JasprW/flowly/tree/937dd6003b901a9a887098e40a6dad76c347986a)

1. Người dùng tạo card có mục tiêu, tiêu chí nghiệm thu và phạm vi, rồi chọn agent để chạy trong workspace của card. Dùng worktree riêng cho card sửa code.
2. Agent triển khai, chạy test, cập nhật Workpad và đưa card qua Design, Development, Test và In review khi phù hợp. Nếu cần quyết định hoặc quyền, Flowly hiển thị Needs you.
3. Với Auto Review bật, Flowly chạy check đã cấu hình và gọi reviewer riêng khi agent giao card vào In review. Nếu review không đạt, Flowly gửi feedback cho chính session vừa giao để sửa. Khi hết số vòng, card chuyển Blocked. [Auto Review Spec](https://github.com/JasprW/flowly/blob/937dd6003b901a9a887098e40a6dad76c347986a/docs/AUTO-REVIEW-SPEC.md)
4. Nếu card cần PR, nêu yêu cầu mở PR và đính kèm link ngay trong card. Agent thực hiện khi đã được cấp quyền. CI và branch protection kiểm các điều kiện merge. Người dùng review, quyết định merge và đóng card. Trạng thái Checked của Flowly phản ánh kết quả Auto Review. [Flowly README](https://github.com/JasprW/flowly/blob/937dd6003b901a9a887098e40a6dad76c347986a/README.md)

## Quan hệ với Kanbanly và SLP

- **Kanbanly hiện tại** là bản tùy chỉnh từ Flowly, tại `/Volumes/Work/alvenix/projects/kanbanly`. Theo hợp đồng R1, card description là Spec, Todo chỉ đánh dấu sẵn sàng, còn Approve & Run duyệt đúng bản Spec rồi giao SLP. Đường `slp-skip` đã biết tạo hoặc tìm lại session Paseo trên worktree, nhưng vẫn lấy provider từ SLP run đang link. Chuyển card sang Test ở đường này có thể merge vào base branch. Tham khảo `server/slp/bridge.ts` và `docs/kanbanly/04-luong-hoat-dong.md` nếu cần giữ hành vi từ Kanbanly.
- **SLP** vẫn hợp với đợt nhiều feature cần QA trên cùng bản tích hợp, hoặc khi cần engine ràng buộc đúng Spec được duyệt và SHA được phép merge. Với card độc lập và PR riêng, thử Flowly cho luồng hằng ngày. Nếu một release cần QA chung, xác định riêng bước kiểm thử tích hợp.
- **Kiro Workflows** là phương án khi cần recipe nhiều stage hoặc checkpoint. Máy có `kiro-cli 3.7.1`. Tài liệu hỗ trợ V3 headless với JSON Lines và chờ workflow kết thúc, nhưng khả năng khởi chạy recipe qua Paseo/ACP và đồng bộ tiến độ về card chưa được thử live. Chọn một bên chịu trách nhiệm review và rework trên mỗi card. [Kiro Workflows](https://kiro.dev/docs/workflows/) · [Kiro headless](https://kiro.dev/docs/cli/headless/)

## Việc đầu tiên trong session mới

1. Sau khi người dùng thêm project vào Paseo, đọc `AGENTS.md` của checkout hiện tại và các tài liệu nó chỉ định trước khi sửa code.
2. Thử một card độc lập có test rõ với Flowly upstream và Auto Review. Quan sát việc tạo session trên worktree, cập nhật board, gửi feedback, sửa trong cùng session và bàn giao PR hoặc yêu cầu quyền phù hợp. Ghi số lần cần người can thiệp và lý do.
3. Dùng kết quả để chốt tùy chỉnh đầu tiên. Các điểm đã nêu để thảo luận là giữ thao tác duyệt chủ động trước khi chạy, chọn provider thuận tiện và hiển thị đủ bằng chứng bàn giao trên card. Việc chuyển card hoặc dữ liệu từ Kanbanly sẽ cần đối chiếu schema và migration riêng nếu phát sinh nhu cầu.

Chưa có lượt chạy live Flowly → agent → PR trên máy này. Trong khảo sát trước, Paseo báo Kanbanly và SLP đang chạy. Typecheck và 32 test skill của SLP đã pass, xác nhận tình trạng repo SLP ở lượt khảo sát đó.
