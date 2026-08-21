import { getAccessToken } from './googleAuth';
import { LessonSession, ClassGroup } from '../types';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  size?: string;
  webViewLink?: string;
  iconLink?: string;
}

const APP_FOLDER_NAME = 'Sổ Nhận Xét Buổi Dạy';

/**
 * Helper to ensure the app's folder exists in Google Drive.
 * If folder creation or search is restricted, falls back gracefully to root/drive.file scope.
 */
export async function getOrCreateAppFolder(): Promise<string | undefined> {
  const token = await getAccessToken();
  if (!token) throw new Error('Vui lòng đăng nhập Google để tiếp tục.');

  try {
    // Search if folder already exists
    const query = encodeURIComponent(
      `name = '${APP_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
    );
    const searchRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)&spaces=drive`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (searchRes.ok) {
      const data = await searchRes.json();
      if (data.files && data.files.length > 0) {
        return data.files[0].id;
      }

      // Create folder if not found
      const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: APP_FOLDER_NAME,
          mimeType: 'application/vnd.google-apps.folder',
        }),
      });

      if (createRes.ok) {
        const created = await createRes.json();
        return created.id;
      }
    }
  } catch (e) {
    console.warn('Folder search/create failed, uploading to root folder:', e);
  }

  // If folder cannot be created, return undefined so file is saved to root of Drive
  return undefined;
}

/**
 * Upload a text or json file with multipart upload to Google Drive
 */
async function uploadMultipartFile(
  fileName: string,
  content: string,
  contentType: string,
  folderId?: string
): Promise<DriveFileItem> {
  const token = await getAccessToken();
  if (!token) throw new Error('Vui lòng đăng nhập Google để tiếp tục.');

  const metadata: any = {
    name: fileName,
    mimeType: contentType,
  };
  if (folderId) {
    metadata.parents = [folderId];
  }

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    `Content-Type: ${contentType}; charset=UTF-8\r\n\r\n` +
    content +
    closeDelimiter;

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartRequestBody,
    }
  );

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message || 'Không thể lưu file lên Google Drive');
  }

  return await res.json();
}

/**
 * Save single session report formatted as text file to Drive
 */
export async function saveSessionReportToDrive(
  session: LessonSession,
  formattedText: string
): Promise<DriveFileItem> {
  const folderId = await getOrCreateAppFolder();
  const safeClassName = (session.className || 'Lop').replace(/[\/\\:*?"<>|]/g, '_');
  const safeDate = session.date || new Date().toISOString().split('T')[0];
  const fileName = `[${safeDate}]_${safeClassName}_Nhan_Xet.txt`;

  return await uploadMultipartFile(fileName, formattedText, 'text/plain', folderId);
}

/**
 * Backup full app state (classes + sessions) to Google Drive
 */
export async function backupAllDataToDrive(
  classes: ClassGroup[],
  sessions: LessonSession[]
): Promise<DriveFileItem> {
  const folderId = await getOrCreateAppFolder();
  const now = new Date();
  const dateStr = now.toISOString().replace(/[:.]/g, '-');
  const fileName = `Sao_Luu_So_Nhan_Xet_${dateStr}.json`;

  const payload = {
    version: 1,
    exportedAt: now.toISOString(),
    appName: 'Sổ Nhận Xét Buổi Dạy',
    classes,
    sessions,
  };

  return await uploadMultipartFile(
    fileName,
    JSON.stringify(payload, null, 2),
    'application/json',
    folderId
  );
}

/**
 * Save class exam scores formatted as JSON file to Drive
 */
export async function saveClassExamScoresToDrive(
  className: string,
  formattedJsonText: string
): Promise<DriveFileItem> {
  const folderId = await getOrCreateAppFolder();
  const safeClassName = (className || 'Lop').replace(/[\/\\:*?"<>|]/g, '_');
  const fileName = `[Diem_Thi]_${safeClassName}.json`;

  return await uploadMultipartFile(fileName, formattedJsonText, 'application/json', folderId);
}

/**
 * List files stored inside the app folder on Google Drive
 */
export async function listAppFilesFromDrive(): Promise<DriveFileItem[]> {
  const token = await getAccessToken();
  if (!token) throw new Error('Vui lòng đăng nhập Google để tiếp tục.');

  const folderId = await getOrCreateAppFolder();
  const query = folderId
    ? encodeURIComponent(`'${folderId}' in parents and trashed = false`)
    : encodeURIComponent(`(name contains 'Nhan_Xet' or name contains 'Sao_Luu_So_Nhan_Xet' or name contains 'Diem_Thi') and trashed = false`);

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&orderBy=modifiedTime desc&fields=files(id,name,mimeType,modifiedTime,size,webViewLink,iconLink)&pageSize=30`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Không thể tải danh sách file từ Google Drive');
  }

  const data = await res.json();
  return data.files || [];
}

/**
 * Download file content as text / json
 */
export async function downloadFileContentFromDrive(fileId: string): Promise<string> {
  const token = await getAccessToken();
  if (!token) throw new Error('Vui lòng đăng nhập Google để tiếp tục.');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Không thể tải nội dung file từ Google Drive');
  }

  return await res.text();
}

/**
 * Delete a file in Google Drive
 */
export async function deleteFileFromDrive(fileId: string): Promise<void> {
  const token = await getAccessToken();
  if (!token) throw new Error('Vui lòng đăng nhập Google để tiếp tục.');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Không thể xóa file trên Google Drive');
  }
}
