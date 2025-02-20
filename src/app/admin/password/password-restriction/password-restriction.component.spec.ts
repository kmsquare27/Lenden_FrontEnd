import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PasswordRestrictionComponent } from './password-restriction.component';

describe('PasswordRestrictionComponent', () => {
  let component: PasswordRestrictionComponent;
  let fixture: ComponentFixture<PasswordRestrictionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PasswordRestrictionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PasswordRestrictionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
