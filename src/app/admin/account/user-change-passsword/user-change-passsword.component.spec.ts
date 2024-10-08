import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserChangePassswordComponent } from './user-change-passsword.component';

describe('UserChangePassswordComponent', () => {
  let component: UserChangePassswordComponent;
  let fixture: ComponentFixture<UserChangePassswordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserChangePassswordComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserChangePassswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
