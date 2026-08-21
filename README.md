# Sổ Nhận Xét Buổi Dạy (Teacher Lesson Log & Student Evaluation)

Ứng dụng web hỗ trợ giáo viên ghi chép, theo dõi chuyên cần, đánh giá thái độ học tập và soạn tin nhắn nhận xét buổi dạy gửi phụ huynh học sinh một cách nhanh chóng, chuyên nghiệp và chuẩn mực.

---

## 🌟 Tính Năng Nổi Bật

1. **Quản Lý Ca Dạy & Lớp Học:**
   - Tạo, chỉnh sửa và xóa danh sách các lớp học.
   - Nạp nhanh danh sách học sinh theo từng lớp vào buổi dạy chỉ với 1 click.

2. **Đánh Giá Học Sinh Toàn Diện:**
   - Tích chọn nhanh: Chuyên cần (Có mặt / Vắng), Hoàn thành BTVN, Tập trung nghe giảng, Tự giác làm bài, Hăng hái phát biểu, Hiểu bài/Tiến bộ, Nói chuyện/Việc riêng, Cần phụ đạo thêm.
   - Thao tác hàng loạt: *Tất cả có mặt*, *Tất cả xong BTVN*, *Tất cả tập trung*.
   - Nhận xét riêng từng em hoặc dùng kho thẻ nhận xét mẫu (Quick Tags).

3. **Mẫu Nhận Xét Chung Ca Dạy Chuẩn Sư Phạm:**
   - Phân loại 4 nhóm chủ đề: *Khen ngợi & Truyền cảm hứng*, *Rèn luyện nề nếp & Tập trung*, *Động viên tự giác & BTVN*, *Luyện thi & Bứt phá giai đoạn nước rút*.

4. **Tích Hợp Excel Thông Minh:**
   - Tải file Excel mẫu (`.xlsx`) chuẩn hóa đầy đủ tiêu chí của app.
   - Upload file Excel/CSV để nạp danh sách học sinh và các đánh giá trực tiếp vào buổi học hoặc vào lớp học.

5. **Xuất Báo Cáo & Tin Nhắn Phụ Huynh:**
   - Xem trước định dạng tin nhắn gửi nhóm Zalo cả lớp hoặc tin nhắn riêng từng học sinh.
   - Sao chép 1 chạm vào clipboard.

6. **Lưu Trữ & Đồng Bộ Dữ Liệu:**
   - Tự động lưu bản nháp và lịch sử buổi dạy trên trình duyệt (LocalStorage).
   - Tích hợp sao lưu / khôi phục dữ liệu an toàn lên **Google Drive**.

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Cục Bộ (Local Development)

### Yêu cầu hệ thống:
- [Node.js](https://nodejs.org/) (phiên bản 18 trở lên)
- Trình quản lý gói `npm` hoặc `pnpm` / `yarn`

### Các bước cài đặt:

```bash
# 1. Clone repository về máy
git clone <URL_REPOSITORY_CUA_BAN>
cd <thu-muc-du-an>

# 2. Cài đặt các thư viện phụ thuộc
npm install

# 3. Chạy môi trường phát triển (Dev server)
npm run dev
```

Mở trình duyệt và truy cập: `http://localhost:3000`

---

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)

- **Frontend:** React 19, TypeScript, Tailwind CSS, Lucide React, Motion.
- **Xử lý Excel:** SheetJS (`xlsx`).
- **Build Tool:** Vite, esbuild.
- **Lưu trữ & Đồng bộ:** LocalStorage API & Google Drive Integration.
