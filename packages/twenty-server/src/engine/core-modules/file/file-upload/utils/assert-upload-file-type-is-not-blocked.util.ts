import { msg } from '@lingui/core/macro';
import { FileFolder } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import {
  BLOCKED_UPLOAD_EXTENSIONS,
  BLOCKED_UPLOAD_MIME_TYPES,
} from 'src/engine/core-modules/file/file-upload/constants/blocked-upload-file-types.constant';
import {
  FileUploadException,
  FileUploadExceptionCode,
} from 'src/engine/core-modules/file/file-upload/file-upload.exception';
import { buildFileInfo } from 'src/engine/core-modules/file/utils/build-file-info.util';

const USER_CONTENT_FILE_FOLDERS: FileFolder[] = [
  FileFolder.FilesField,
  FileFolder.Workflow,
  FileFolder.EmailAttachment,
  FileFolder.AgentChat,
];

export const assertUploadFileTypeIsNotBlocked = ({
  fileFolder,
  filename,
  mimeType,
}: {
  fileFolder: FileFolder;
  filename: string;
  mimeType?: string;
}): void => {
  if (!USER_CONTENT_FILE_FOLDERS.includes(fileFolder)) {
    return;
  }

  const extension = buildFileInfo(filename).ext.trim().toLowerCase();

  if (
    !BLOCKED_UPLOAD_EXTENSIONS.has(extension) &&
    !(isDefined(mimeType) && BLOCKED_UPLOAD_MIME_TYPES.has(mimeType))
  ) {
    return;
  }

  throw new FileUploadException(
    `Files with extension "${extension}" and MIME type "${mimeType ?? 'unknown'}" cannot be uploaded to ${fileFolder}`,
    FileUploadExceptionCode.BAD_REQUEST,
    {
      userFriendlyMessage: msg`This file format is not supported.`,
    },
  );
};
