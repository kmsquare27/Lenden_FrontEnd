import { DomSanitizer } from '@angular/platform-browser';
import { SafeHtmlPipePipe } from './safe-html-pipe.pipe';
import { TestBed } from '@angular/core/testing';

describe('SafeHtmlPipePipe', () => {
  let sanitizer: DomSanitizer;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DomSanitizer]
    });
    sanitizer = TestBed.inject(DomSanitizer);
  });

  it('create an instance', () => {
    const pipe = new SafeHtmlPipePipe(sanitizer);
    expect(pipe).toBeTruthy();
  });
});
