import { TestBed } from '@angular/core/testing';

import { TfaConfigService } from './tfa-config.service';

describe('TfaConfigService', () => {
  let service: TfaConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TfaConfigService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
