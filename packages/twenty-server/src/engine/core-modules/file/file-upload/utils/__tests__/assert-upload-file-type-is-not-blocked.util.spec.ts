import { FileFolder } from 'twenty-shared/types';

import { FileUploadException } from 'src/engine/core-modules/file/file-upload/file-upload.exception';
import { assertUploadFileTypeIsNotBlocked } from 'src/engine/core-modules/file/file-upload/utils/assert-upload-file-type-is-not-blocked.util';

describe('assertUploadFileTypeIsNotBlocked', () => {
  it.each(['setup.exe', 'page.HTML', 'script.js', 'shell.php', 'run.sh'])(
    'should refuse %s by extension',
    (filename) => {
      expect(() =>
        assertUploadFileTypeIsNotBlocked({
          fileFolder: FileFolder.FilesField,
          filename,
        }),
      ).toThrow(FileUploadException);
    },
  );

  it('should refuse an executable renamed to a harmless extension', () => {
    expect(() =>
      assertUploadFileTypeIsNotBlocked({
        fileFolder: FileFolder.EmailAttachment,
        filename: 'invoice.pdf',
        mimeType: 'application/x-msdownload',
      }),
    ).toThrow(FileUploadException);
  });

  it.each([
    ['contract.pdf', 'application/pdf'],
    ['photo.png', 'image/png'],
    ['list.csv', 'text/csv'],
    ['notes', 'application/octet-stream'],
  ])('should accept %s', (filename, mimeType) => {
    expect(() =>
      assertUploadFileTypeIsNotBlocked({
        fileFolder: FileFolder.FilesField,
        filename,
        mimeType,
      }),
    ).not.toThrow();
  });

  it('should leave application build folders alone', () => {
    expect(() =>
      assertUploadFileTypeIsNotBlocked({
        fileFolder: FileFolder.BuiltFrontComponent,
        filename: 'index.mjs',
        mimeType: 'text/javascript',
      }),
    ).not.toThrow();
  });
});
