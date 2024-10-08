import { TestBed } from '@angular/core/testing';

import { ProfileMakerCheckerService } from './profile-maker-checker.service';

describe('ProfileMakerCheckerService', () => {
  let service: ProfileMakerCheckerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProfileMakerCheckerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
