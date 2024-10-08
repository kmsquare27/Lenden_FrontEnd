import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CounterChangePasswordComponent } from './counter-change-password.component';

describe('CounterChangePasswordComponent', () => {
  let component: CounterChangePasswordComponent;
  let fixture: ComponentFixture<CounterChangePasswordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CounterChangePasswordComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CounterChangePasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
