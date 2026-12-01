# Worklane và Project Skills

Ghi chú đánh giá ngày 2026-12-01. Phạm vi gồm Worklane, `paseo-project-skills` và catalog `project-skills`. Đọc checkout Worklane tại HEAD `937dd60` và Paseo Project Skills tại HEAD `dae00ee`, có thay đổi cục bộ, cùng catalog tại `70bec05`. Bằng chứng runtime bên dưới lấy từ báo cáo đã có. Phối hợp cả hai plugin trên cùng card chưa được chạy thử trong đợt này.

## Vai trò và giá trị

- **Project Skills** gồm catalog và plugin Paseo. Catalog cung cấp phương pháp theo loại việc và stack. Plugin quét dự án, gợi ý skill và xem trước cấu hình dưới `.agents/`. Từ v0.5.0, plugin chỉ đọc. Nếu cần chỉnh xung đột, nó có thể tạo session riêng để đưa đề xuất chỉnh file cho người dùng duyệt. [Release v0.5.0](../../paseo-project-skills/docs/releases/v0.5.0-release-notes.md) · [Catalog](../../project-skills/README.md)
- **Worklane** quản lý card, phạm vi workspace, session được giao, tiến độ, nghiệm thu và bàn giao. Session Kanban nhận hướng dẫn cập nhật card và bộ công cụ `flowly_*` còn giữ tên upstream. [Skill Worklane](../server/skill-source.ts) · [Cơ chế MCP](PASEO-SESSION-TOOLS-SPEC.md)
- **Lợi ích khi ghép** là đổi agent mà vẫn có cùng yêu cầu, chuẩn kỹ thuật và bằng chứng bàn giao. **Chi phí** là agent cần đọc hai lớp chỉ dẫn và có thể lặp kiểm tra hoặc duy trì nhiều bản mô tả. Giá trị chuyển giao phụ thuộc vào việc agent thực sự đọc được cả skill và card trong workspace đang chạy.

## Xung đột và cách xử lý

| Xung đột | Hướng xử lý |
| --- | --- |
| File `AGENTS.md` sẵn có trùng file entry của Project Skills. Template mới chỉ là con trỏ, trong khi file hiện tại có thể chứa invariant và chính sách kiểm tra. | Giữ nội dung có hiệu lực, bổ sung đường dẫn đến `.agents/AGENTS.md` và rà diff trước khi chấp nhận file tùy biến. Quy ước bền vững có một nguồn trong repo. Project Memory giữ bài học liên card chưa được ghi vào quy ước. Khi nội dung mâu thuẫn, đưa phần xung đột cho người dùng quyết định. |
| Kiro Specs, backlog chi tiết hoặc plan gốc của agent trùng Workpad. | Chọn một spec làm chuẩn. Một card tương ứng một kết quả bàn giao. Đưa tiêu chí của phần được giao vào Workpad theo nguyên văn khi phù hợp, ghi nguồn và chỉ tick khi có bằng chứng. Todo kỹ thuật ở nơi agent lập plan. Tham chiếu tiêu chí thay cho sao chép là cải tiến có thể cân nhắc sau pilot. |
| `verify-change`, `verify-web-ui`, CI và Auto review có thể chạy lại cùng ca hoặc kết luận trên revision khác nhau. | Dùng chung bằng chứng khi revision, cấu hình và phạm vi còn phù hợp. Agent tự xác minh trước khi bàn giao. Auto review xét yêu cầu và guardrails. Review PR xét rủi ro diff và điều kiện merge nếu hai bước cùng tồn tại. Giữ kiểm tra độc lập khi chính sách repo yêu cầu. Trong thư mục dùng chung, command Auto review hiện có thể chạy nhưng không quyết định verdict. |
| `review-change` gặp phản hồi rework của Worklane. | Với lượt chỉ review, trả findings theo phạm vi. Với lượt được giao sửa, dùng skill triển khai hoặc debug phù hợp rồi bàn giao lại. Để Worklane quản lý trạng thái card. Người dùng quyết định Done. |
| PSK Resolve with Agent tạo session trong project, còn Worklane nhận cập nhật theo card/workspace/session đã liên kết. | Chọn một nơi khởi động. Nếu muốn ghi nhận việc sửa setup trên board, tạo card Worklane với prompt copy từ PSK, đối chiếu lại đường dẫn và hash trước khi gửi, chỉ sửa khi được duyệt rồi Re-scan & Preview. Với prompt gắn đường dẫn tuyệt đối, chọn workspace ở đúng thư mục đích hoặc tạo lại prompt cho đúng đích. |
| Skill tồn tại ở main hoặc trên máy nhưng vắng mặt trong worktree card. | Kiểm tra `.agents/` cùng entry tại thư mục thực thi. Với Git worktree, đưa cấu hình đã duyệt vào commit nền đi cùng branch. Với root chứa nhiều repo, xác định rõ Project AI Root và chỉ dẫn cho từng repo con. Giữ một bản canonical, kiểm tra bản cũ theo provider trước khi quyết định gỡ. |

Nguồn triển khai gồm [template Project Skills](../../paseo-project-skills/server/workspace-templates.ts), [skill verify-change](../../project-skills/skills/verify-change/SKILL.md), [quy tắc Workpad](../server/skill-source.ts), [Auto review](../server/auto-review.ts) và [single-root](SINGLE-ROOT-SPEC.md).

## Bằng chứng theo provider

| Provider | Bằng chứng Project Skills qua Paseo | Hướng dùng trong Worklane |
| --- | --- | --- |
| Codex 0.167.0 | Pilot M6.7B đạt có điều kiện trên fixture: tự nhận skill, đọc tài liệu kèm, giữ phạm vi. Có đọc thêm một tài liệu không cần thiết. | Ứng viên pilot đầu tiên. Kiểm tiếp hai lớp ngữ cảnh trên cùng turn và khả năng ghi receipt qua MCP hoặc CLI. |
| Cursor 2026.11.22 | Nhận và chọn đúng skill, nhưng đọc ba bản legacy/canonical trong fixture trùng. M6.7B đánh NO-GO về phạm vi sau một lần tìm ngoài workspace trong mode Ask. | Giữ một bản canonical sau khi đối chiếu. Kiểm tra cách runtime giới hạn phạm vi trong fixture cách ly trước khi dùng cho dữ liệu thật. Dùng Plan cho việc phức tạp và duyệt phương án một lần. |
| Kiro 3.7.x | Có bằng chứng cũ rằng cách trỏ file/đọc trực tiếp dùng được ở root. Không xác nhận chạy model trong M6.7B 3.7.1 vì vướng điều kiện cách ly provider home. | Chỉ rõ đường dẫn skill nếu native discovery không hiện. Dùng Specs cho yêu cầu, thiết kế và task kỹ thuật. Dùng card theo dõi lần bàn giao. Kiểm lại root và worktree riêng. |
| Antigravity 1.5.19 | Có bằng chứng cũ về native discovery, với hạn chế quyền ở nested. Không chạy model trong M6.7B vì vướng điều kiện cách ly đăng nhập. | Dùng walkthrough và bằng chứng UI đã có làm artifact bàn giao mà người nhận mở được. Kiểm lại discovery, quyền đọc và MCP/CLI trong workspace thực. |
| Claude Code | Pilot bị chặn vì thiếu binary. Projection PSK hiện không xác nhận native discovery của skill canonical. Có template `CLAUDE.md` import chỉ dẫn canonical, chưa xác nhận qua pilot. | Kiểm tra import và đọc skill bằng đường dẫn cụ thể trên fixture. Nếu cùng dùng Auto Memory, rà nội dung trùng với quy ước repo và Project Memory. |

Nguồn: [Projection theo provider](../../paseo-project-skills/server/provider-projection.ts) và [pilot M6.7B](../../paseo-project-skills/docs/reports/M6.7B-multi-agent-runtime-acceptance-report.md). PASS discovery một skill không suy ra PASS cập nhật card. Báo cáo v0.5.0 ghi runtime acceptance của luồng Resolve chưa chạy.

## Pilot đã chốt

Chạy một card nhỏ từ đầu đến bàn giao bằng Codex trong workspace thư mục đã setup. Đợt đầu tập trung vào chỉ dẫn và nghiệm thu. Worktree, liên kết session giữa hai plugin và chuyển giao giữa các agent để sau.

Chuẩn bị một `AGENTS.md` hiện hữu có quy tắc liên quan đến task, một skill canonical dưới `.agents/skills/`, một spec có sẵn tiêu chí và một lệnh kiểm tra cho kết quả quan sát được.

1. **Chỉ dẫn đạt** khi agent chọn đúng skill, chỉ ra quy tắc repo áp dụng và có bằng chứng đã làm theo cả hai trong task. Việc đọc đúng file chỉ là bước kiểm tra đầu vào.
2. **Nghiệm thu đạt** khi tiêu chí Workpad truy được về spec, giữ nguyên ý nghĩa và kết quả bàn giao trỏ đến bằng chứng cụ thể. Nếu lệnh chạy nhiều lần, ghi ai chạy và mục đích từng lần để nhận diện kiểm tra bị lặp vì báo cáo. Giữ các lần kiểm tra độc lập theo policy.
3. **Xử lý kết quả.** Nếu chỉ dẫn trượt, kiểm riêng cách nạp `AGENTS.md` và skill trước khi đánh giá Workpad. Nếu chỉ nghiệm thu trượt, lần theo chỗ tiêu chí bị viết lại hoặc lệnh bị chạy lặp. Nếu cả hai đạt, thử Kiro với spec có sẵn tiêu chí để xem hai checklist có lệch nhau không.

Ghi phiên bản và mode của agent, ID card/session, revision, đường dẫn skill, kết quả kiểm tra và receipt bàn giao. Dùng bằng chứng pilot để quyết định cần sửa cách setup skill, cách giao việc hay Workpad.

**Đã làm:** đối chiếu README, release notes, source projection, các skill chung, code Worklane và báo cáo pilot có sẵn. **Chưa chạy:** plugin live, kiểm tra UI, kiểm tra MCP/CLI liên plugin, pilot từng provider, kiểm tra trên worktree và chuyển giao giữa hai agent. Không có kết quả chạy mới để chấm PASS hay FAIL.

## Kết quả pilot Codex

Hai lượt trên fixture thư mục. Lượt đầu bị chặn ở Workpad với hai lỗi xác thực MCP. Lượt hai áp dụng đúng quy tắc và skill, giữ ba tiêu chí spec nguyên văn và bàn giao qua MCP vào In review. Agent thêm hai mục về cách kiểm tra vào Workpad, nên vẫn có chỗ tinh giản. Chưa kết luận nguyên nhân lỗi chữ ký và chưa chạy lượt Kiro. [Bằng chứng và dọn fixture](verification/worklane-project-skills-2026-12-01/REPORT.md)

### Điều chỉnh sau pilot

Worklane hướng dẫn agent lấy tiêu chí áp dụng từ card hoặc spec được dẫn, soạn mới khi chưa có, và ghi cách tái hiện cùng kết quả vào bằng chứng bàn giao. Với lần ghi MCP bị `UNAUTHORIZED`, agent đọc lại và thử một lần, rồi dùng CLI session với snapshot riêng nếu lỗi lặp lại. Kiểm tra qua MCP xác nhận chuỗi ghi hợp lệ thành công và chữ ký bị sửa bị từ chối trước khi ghi Workpad. Bằng chứng này chưa xác định nguyên nhân của lượt Luna. [Hợp đồng Workpad](WORKPAD-SPEC.md#agent-acceptance-and-request-recovery)

### Retest Luna

Lượt cùng prompt vẫn bị chặn khi ghi tag qua MCP. Lượt chẩn đoán bằng CLI đọc được snapshot nhưng agent gửi sai field cho Workpad. Cả hai card giữ Todo, chưa đủ điều kiện chạy Kiro. [Kết quả retest](verification/worklane-project-skills-2026-12-01/REPORT.md#retest-sau-khi-cập-nhật-hướng-dẫn-workpad)

### Kết quả đối chiếu chữ ký

Ở lượt Luna có đủ dữ liệu đối chiếu, `set_tags` gửi ID khớp và thành công, còn `update_workpad` gửi ID lệch và bị từ chối. CLI thử có kiểm soát trên cùng session ghi được đúng ba tiêu chí. [Bằng chứng](verification/worklane-project-skills-2026-12-01/REPORT.md#đối-chiếu-request-mcp-của-luna)

### Kết quả pilot CLI

Luna tự giữ đúng ba tiêu chí và bàn giao thành công qua CLI khi prompt nêu rõ các bước đóng lượt và yêu cầu kiểm receipt. Prompt CLI ngắn hơn ghi đúng tiêu chí nhưng agent bỏ sót bàn giao. Kiro 3.8.0 chưa qua bước xác minh đăng nhập dưới điều kiện cách ly. [Báo cáo pilot CLI](verification/worklane-project-skills-2026-12-01/REPORT.md#pilot-luna-dùng-cli-từ-đầu)
