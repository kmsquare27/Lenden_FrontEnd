import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PasswordPolicyListComponent } from './password-policy-list.component';

describe('PasswordPolicyListComponent', () => {
  let component: PasswordPolicyListComponent;
  let fixture: ComponentFixture<PasswordPolicyListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PasswordPolicyListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PasswordPolicyListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
