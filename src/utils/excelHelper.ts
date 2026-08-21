import * as XLSX from 'xlsx';
import { StudentEvaluation } from '../types';

export interface ExcelStudentRow {
  stt?: number | string;
  name: string;
  attended?: boolean | string;
  homeworkCompleted?: boolean | string;
  focused?: boolean | string;
  selfDisciplined?: boolean | string;
  activelyParticipating?: boolean | string;
  goodProgress?: boolean | string;
  distracted?: boolean | string;
  needsSupport?: boolean | string;
  note?: string;
}

/**
 * Generates and downloads a standardized template Excel file for student evaluations / class registration.
 */
export function downloadExcelTemplate(fileName = 'Mau_Danh_Sach_Lop_Nhan_Xet.xlsx') {
  const headers = [
    'STT',
    'Họ và Tên (*)',
    'Đi học đầy đủ (1: Có / 0: Vắng)',
    'Hoàn thành BTVN (1: Có / 0: Chưa)',
    'Tập trung nghe giảng (1: Có / 0: Không)',
    'Tự giác luyện tập (1: Có / 0: Không)',
    'Hăng hái phát biểu (1: Có / 0: Không)',
    'Tiếp thu tốt / Tiến bộ (1: Có / 0: Không)',
    'Nói chuyện / Việc riêng (1: Có / 0: Không)',
    'Cần phụ đạo thêm (1: Có / 0: Không)',
    'Ghi chú / Nhận xét riêng',
  ];

  const sampleRows = [
    [1, 'Nguyễn Văn An', 1, 1, 1, 1, 1, 1, 0, 0, 'Hiểu bài nhanh, giải toán tốt'],
    [2, 'Trần Thị Bích', 1, 1, 1, 1, 0, 1, 0, 0, 'Học chăm chỉ, tính toán cẩn thận'],
    [3, 'Lê Hoàng Long', 1, 0, 0, 0, 0, 0, 1, 1, 'Còn nói chuyện riêng, cần làm bù BTVN'],
    [4, 'Phạm Minh Đức', 1, 1, 1, 1, 1, 0, 0, 0, 'Hăng hái phát biểu xây dựng bài'],
    [5, 'Vũ Hải Yến', 0, 0, 0, 0, 0, 0, 0, 0, 'Nghỉ học có phép'],
  ];

  const wsData = [
    ['DANH SÁCH HỌC SINH & ĐÁNH GIÁ BUỔI DẠY'],
    ['(Ghi chú: Cột Họ và Tên là bắt buộc. Các cột đánh giá điền 1 là Có, 0 hoặc để trống là Không)'],
    [],
    headers,
    ...sampleRows,
  ];

  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Set column widths
  ws['!cols'] = [
    { wch: 6 },  // STT
    { wch: 25 }, // Họ và tên
    { wch: 18 }, // Đi học
    { wch: 18 }, // BTVN
    { wch: 20 }, // Tập trung
    { wch: 18 }, // Tự giác
    { wch: 18 }, // Phát biểu
    { wch: 20 }, // Tiến bộ
    { wch: 22 }, // Việc riêng
    { wch: 18 }, // Cần phụ đạo
    { wch: 35 }, // Ghi chú
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'DanhSachHocSinh');

  XLSX.writeFile(wb, fileName);
}

/**
 * Parses an Excel or CSV file uploaded by the user into a list of student objects or names.
 */
export function parseExcelFile(
  file: File
): Promise<{ students: Partial<StudentEvaluation>[]; names: string[]; errors: string[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) {
          return resolve({ students: [], names: [], errors: ['File Excel không có dữ liệu trang tính (Sheet).'] });
        }

        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1, defval: '' });

        if (!jsonData || jsonData.length === 0) {
          return resolve({ students: [], names: [], errors: ['Trang tính rỗng, vui lòng kiểm tra lại file.'] });
        }

        // Find header row containing student name column
        let headerRowIndex = -1;
        let nameColIndex = -1;
        let attendedColIndex = -1;
        let hwColIndex = -1;
        let focusedColIndex = -1;
        let selfColIndex = -1;
        let activeColIndex = -1;
        let progressColIndex = -1;
        let distractColIndex = -1;
        let supportColIndex = -1;
        let noteColIndex = -1;

        for (let r = 0; r < Math.min(10, jsonData.length); r++) {
          const row = jsonData[r];
          if (!Array.isArray(row)) continue;

          for (let c = 0; c < row.length; c++) {
            const cellVal = String(row[c] || '').toLowerCase().trim();
            if (
              cellVal.includes('họ và tên') ||
              cellVal.includes('họ tên') ||
              cellVal.includes('tên học sinh') ||
              cellVal === 'tên' ||
              cellVal === 'name' ||
              cellVal === 'fullname'
            ) {
              headerRowIndex = r;
              nameColIndex = c;
              break;
            }
          }

          if (headerRowIndex !== -1) {
            // Check other columns in this header row
            const headerRow = jsonData[headerRowIndex];
            for (let c = 0; c < headerRow.length; c++) {
              const val = String(headerRow[c] || '').toLowerCase().trim();
              if (c === nameColIndex) continue;
              if (val.includes('đi học') || val.includes('chuyên cần') || val.includes('có mặt') || val.includes('attended')) attendedColIndex = c;
              else if (val.includes('btvn') || val.includes('bài tập về nhà') || val.includes('homework')) hwColIndex = c;
              else if (val.includes('tập trung') || val.includes('focused')) focusedColIndex = c;
              else if (val.includes('tự giác') || val.includes('chủ động') || val.includes('self')) selfColIndex = c;
              else if (val.includes('phát biểu') || val.includes('xây dựng bài') || val.includes('active')) activeColIndex = c;
              else if (val.includes('tiến bộ') || val.includes('hiểu bài') || val.includes('tiếp thu') || val.includes('progress')) progressColIndex = c;
              else if (val.includes('nói chuyện') || val.includes('việc riêng') || val.includes('mất tập trung') || val.includes('distract')) distractColIndex = c;
              else if (val.includes('phụ đạo') || val.includes('lưu ý') || val.includes('support')) supportColIndex = c;
              else if (val.includes('ghi chú') || val.includes('nhận xét') || val.includes('note')) noteColIndex = c;
            }
            break;
          }
        }

        const parseBoolVal = (val: any, defaultVal = true): boolean => {
          if (val === undefined || val === null || val === '') return defaultVal;
          const s = String(val).toLowerCase().trim();
          if (s === '1' || s === 'true' || s === 'x' || s === 'v' || s === 'có' || s === 'yes' || s === 'đạt') return true;
          if (s === '0' || s === 'false' || s === 'không' || s === 'ko' || s === 'k' || s === 'no' || s === 'chưa' || s === 'vắng') return false;
          return defaultVal;
        };

        const students: Partial<StudentEvaluation>[] = [];
        const names: string[] = [];

        // If no explicit header was found, scan row by row from row 0 and take first column with non-numeric text as names
        const startRow = headerRowIndex !== -1 ? headerRowIndex + 1 : 0;

        for (let r = startRow; r < jsonData.length; r++) {
          const row = jsonData[r];
          if (!Array.isArray(row) || row.length === 0) continue;

          let studentName = '';
          if (nameColIndex !== -1) {
            studentName = String(row[nameColIndex] || '').trim();
          } else {
            // Find first cell with text
            for (let c = 0; c < row.length; c++) {
              const cell = String(row[c] || '').trim();
              if (cell && isNaN(Number(cell)) && cell.length > 1) {
                studentName = cell;
                break;
              }
            }
          }

          // Skip if header or empty
          if (!studentName || studentName.toLowerCase().includes('họ và tên') || studentName.toLowerCase().includes('danh sách')) {
            continue;
          }

          names.push(studentName);

          const studentObj: Partial<StudentEvaluation> = {
            id: `student-excel-${Date.now()}-${r}`,
            name: studentName,
            attended: attendedColIndex !== -1 ? parseBoolVal(row[attendedColIndex], true) : true,
            homeworkCompleted: hwColIndex !== -1 ? parseBoolVal(row[hwColIndex], true) : true,
            focused: focusedColIndex !== -1 ? parseBoolVal(row[focusedColIndex], true) : true,
            selfDisciplined: selfColIndex !== -1 ? parseBoolVal(row[selfColIndex], true) : true,
            activelyParticipating: activeColIndex !== -1 ? parseBoolVal(row[activeColIndex], false) : false,
            goodProgress: progressColIndex !== -1 ? parseBoolVal(row[progressColIndex], false) : false,
            distracted: distractColIndex !== -1 ? parseBoolVal(row[distractColIndex], false) : false,
            needsSupport: supportColIndex !== -1 ? parseBoolVal(row[supportColIndex], false) : false,
            note: noteColIndex !== -1 ? String(row[noteColIndex] || '').trim() : '',
          };

          students.push(studentObj);
        }

        if (names.length === 0) {
          return resolve({
            students: [],
            names: [],
            errors: ['Không tìm thấy tên học sinh nào trong file Excel. Vui lòng kiểm tra lại cấu trúc cột.'],
          });
        }

        resolve({ students, names, errors: [] });
      } catch (err: any) {
        reject(err);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}
