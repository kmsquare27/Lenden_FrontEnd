import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileCheckerDetailsComponent } from './profile-checker-details.component';

describe('ProfileCheckerDetailsComponent', () => {
  let component: ProfileCheckerDetailsComponent;
  let fixture: ComponentFixture<ProfileCheckerDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProfileCheckerDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProfileCheckerDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
