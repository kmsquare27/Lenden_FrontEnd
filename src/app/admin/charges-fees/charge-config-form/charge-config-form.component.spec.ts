import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargeConfigFormComponent } from './charge-config-form.component';

describe('ChargeConfigFormComponent', () => {
  let component: ChargeConfigFormComponent;
  let fixture: ComponentFixture<ChargeConfigFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChargeConfigFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChargeConfigFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
