import { TestBed } from '@angular/core/testing';

import { TrasactionFeatureMappingService } from './trasaction-feature-mapping.service';

describe('TrasactionFeatureMappingService', () => {
  let service: TrasactionFeatureMappingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TrasactionFeatureMappingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
