import { fileItemKind, isEpubFile, mimeTypeForFilename } from '../src/file-kind';

describe('fileItemKind (HAT-1471)', () => {
  test('an EPUB is an E-Book, by its type or, when the type says nothing, its name', () => {
    expect(fileItemKind('application/epub+zip', 'Alice.epub').subType).toBe('ebook');
    expect(fileItemKind('application/epub+zip', null).subType).toBe('ebook');
    // A phone or a sending app often says only octet-stream.
    expect(fileItemKind('application/octet-stream', 'Alice.EPUB').subType).toBe('ebook');
    expect(fileItemKind('', 'alice.epub')).toEqual({ subType: 'ebook', mediaKind: 'file' });
  });

  test('sound: an .m4b is an Audiobook, other audio is Audio, even typed as video', () => {
    expect(fileItemKind('audio/x-m4b', 'book.m4b').subType).toBe('audiobook');
    expect(fileItemKind('video/mp4', 'book.m4b').subType).toBe('audiobook');
    expect(fileItemKind('audio/mpeg', 'song.mp3').subType).toBe('audio');
    expect(fileItemKind('video/mp4', 'talk.m4a').subType).toBe('audio');
    expect(fileItemKind('', 'song.mp3').subType).toBe('audio');
  });

  test('pictures and videos', () => {
    expect(fileItemKind('image/jpeg', 'a.jpg')).toEqual({ subType: 'image', mediaKind: 'image' });
    expect(fileItemKind('application/octet-stream', 'a.heic')).toEqual({ subType: 'image', mediaKind: 'image' });
    expect(fileItemKind('video/mp4', 'clip.mp4')).toEqual({ subType: 'video', mediaKind: 'video' });
  });

  test('a PDF, a document or an unknown file is a File(s) item', () => {
    expect(fileItemKind('application/pdf', 'chart.pdf').subType).toBe('file_group');
    expect(fileItemKind('application/octet-stream', 'notes.docx').subType).toBe('file_group');
    expect(fileItemKind(null, null).subType).toBe('file_group');
  });

  test('the type a file says wins over its name, except .epub, which the reader opens by name too', () => {
    expect(fileItemKind('image/png', 'cover.pdf').subType).toBe('image');
    expect(fileItemKind('application/pdf', 'odd.epub').subType).toBe('ebook');
  });
});

describe('mimeTypeForFilename and isEpubFile', () => {
  test('names its type, or nothing for an unknown extension', () => {
    expect(mimeTypeForFilename('Book.Epub')).toBe('application/epub+zip');
    expect(mimeTypeForFilename('a.m4b')).toBe('audio/mp4');
    expect(mimeTypeForFilename('plan')).toBe('');
    expect(mimeTypeForFilename('x.unknownext')).toBe('');
  });

  test('isEpubFile', () => {
    expect(isEpubFile('application/epub+zip')).toBe(true);
    expect(isEpubFile('application/octet-stream', 'a.epub')).toBe(true);
    expect(isEpubFile('application/pdf', 'a.pdf')).toBe(false);
  });
});
