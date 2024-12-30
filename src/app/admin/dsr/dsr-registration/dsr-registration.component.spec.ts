import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DSRRegistrationComponent } from './dsr-registration.component';

describe('DSRRegistrationComponent', () => {
  let component: DSRRegistrationComponent;
  let fixture: ComponentFixture<DSRRegistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DSRRegistrationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DSRRegistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
