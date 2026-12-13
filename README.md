# Ôn luyện HSK 1–6 (HSK 3.0)

App miễn phí chạy trên trình duyệt để học từ vựng HSK 1–6 theo **danh sách HSK 3.0**, giải thích bằng tiếng Việt, câu ví dụ tiếng Trung có pinyin.

**Dùng ngay:** https://vuvananh1972-byte.github.io/hskontaptt.com/

- Chọn cấp HSK 1–6. Mỗi ngày học một nhóm từ mới (HSK 1: 20 từ, HSK 2: 25 từ, HSK 3–6: 30 từ).
- Thẻ ghi nhớ, phát âm, ôn tập ngắt quãng (SM-2), kiểm tra cuối ngày (đạt 80% mở ngày tiếp theo), kiểm tra tuần, thi thử, sổ lỗi sai, từ điển.
- **Bài khoá** cho mọi cấp (74 bài: HSK 1: 14, HSK 2–6: mỗi cấp 12), soạn riêng cho app, có pinyin, bản dịch ẩn, từ mới theo danh sách HSK 3.0, chú thích ngữ pháp, câu hỏi và bài kể lại.
- **Viết chữ Hán**: nét cơ bản, 7 quy tắc thứ tự nét, bộ thủ thường gặp (tên Hán Việt), hoạt hình thứ tự nét, tô theo mẫu / viết không mẫu bằng chuột hoặc ngón tay, in giấy luyện viết ô chữ điền. Có dữ liệu nét cho toàn bộ 1.799 chữ HSK 1–6, dùng được khi không có mạng.
- HSK 6 có thêm lộ trình 60 ngày đầy đủ: ngữ pháp, đọc, nghe, viết, nói.
- Tiến độ chỉ lưu trong trình duyệt của người học (không có máy chủ, không thu thập dữ liệu).

## Tải bộ từ vựng HSK 1–6

Thư mục [`files/`](files/): `HSK1-6-tu-vung-day-du.xlsx` (mỗi cấp một trang), `HSK1-6-tu-vung-day-du.csv`, và `HSK1.csv` … `HSK6.csv`. Tổng 5.363 từ.

## Nguồn và giấy phép

- Danh sách từ HSK 3.0: [drkameleon/complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT).
- Nghĩa tiếng Anh: [CC-CEDICT](https://cc-cedict.org/) (CC BY-SA 4.0).
- Nghĩa tiếng Việt, kết hợp từ, câu ví dụ, bài đọc/nghe/ngữ pháp HSK 6: biên soạn với sự hỗ trợ của Claude; pinyin câu ví dụ cấp 1–5 tạo tự động bằng pypinyin. Có thể còn sai sót, nên đối chiếu từ điển khi cần.

- Bài khoá: do Claude soạn mới (tham khảo khung chủ đề giáo trình chuẩn HSK, không chép nội dung sách). Nguồn ở `tools/texts/`, dựng lại bằng `python3 tools/build_texts.py`.
- Dữ liệu nét chữ: [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) qua gói hanzi-writer-data (Arphic Public License, xem `lib/ARPHICPL.TXT`); thư viện [Hanzi Writer](https://hanziwriter.org) (MIT). Dựng lại bằng `node tools/build_strokes.js`.

Được tự do sử dụng và chia sẻ, vui lòng ghi nguồn.
