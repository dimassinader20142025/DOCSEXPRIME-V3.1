export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
  iconLink?: string;
}

export class DriveAuthExpiredError extends Error {
  constructor(message = 'Google Drive session expired or insufficient token.') {
    super(message);
    this.name = 'DriveAuthExpiredError';
  }
}

async function parseDriveResponse<T>(res: Response): Promise<T> {
  if (res.status === 401 || res.status === 403) {
    const errBody = await res.json().catch(() => ({}));
    const msg = errBody?.error?.message || `Google Drive authorization failed (${res.status})`;
    if (res.status === 401) {
      throw new DriveAuthExpiredError(msg);
    }
    throw new Error(msg);
  }
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Google Drive API error (${res.status})`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export async function listDriveFiles(
  accessToken: string,
  searchQuery = '',
  pageSize = 25
): Promise<DriveFileItem[]> {
  const escaped = searchQuery.trim().replace(/'/g, "\\'");
  const qParts = ['trashed = false'];
  if (escaped) {
    qParts.push(`name contains '${escaped}'`);
  }

  const params = new URLSearchParams({
    pageSize: String(pageSize),
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,mimeType,modifiedTime,size,webViewLink,iconLink)',
    q: qParts.join(' and '),
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = await parseDriveResponse<{ files?: DriveFileItem[] }>(res);
  return data.files || [];
}

export async function getDriveFileTextContent(
  accessToken: string,
  file: Pick<DriveFileItem, 'id' | 'mimeType'>
): Promise<string> {
  const isGoogleDoc = file.mimeType === 'application/vnd.google-apps.document';
  const isGoogleSheet = file.mimeType === 'application/vnd.google-apps.spreadsheet';

  let url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`;
  if (isGoogleDoc) {
    url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text/plain`;
  } else if (isGoogleSheet) {
    url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text/csv`;
  }

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (res.status === 401) {
    throw new DriveAuthExpiredError();
  }
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Unable to read file (${res.status})`);
  }

  return res.text();
}

function buildMultipartBody(metadata: Record<string, unknown>, content: string, mimeType: string) {
  const boundary = 'docsexprime_drive_boundary_' + Math.random().toString(36).slice(2);
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${mimeType}; charset=UTF-8\r\n\r\n` +
    `${content}\r\n` +
    `--${boundary}--`;

  return { boundary, body };
}

export async function uploadDriveFile(
  accessToken: string,
  options: { name: string; content: string; mimeType?: string }
): Promise<DriveFileItem> {
  const mimeType = options.mimeType || 'text/plain';
  const { boundary, body } = buildMultipartBody(
    { name: options.name, mimeType },
    options.content,
    mimeType
  );

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  return parseDriveResponse<DriveFileItem>(res);
}

export async function updateDriveFile(
  accessToken: string,
  fileId: string,
  options: { name: string; content: string; mimeType?: string }
): Promise<DriveFileItem> {
  const mimeType = options.mimeType || 'text/plain';
  const { boundary, body } = buildMultipartBody(
    { name: options.name },
    options.content,
    mimeType
  );

  const res = await fetch(
    `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
      fileId
    )}?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size,webViewLink`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  return parseDriveResponse<DriveFileItem>(res);
}

export async function deleteDriveFile(
  accessToken: string,
  fileId: string
): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  await parseDriveResponse<void>(res);
}
