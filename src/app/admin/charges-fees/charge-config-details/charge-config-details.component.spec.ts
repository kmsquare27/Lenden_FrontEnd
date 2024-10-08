import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargeConfigDetailsComponent } from './charge-config-details.component';

describe('ChargeConfigDetailsComponent', () => {
  let component: ChargeConfigDetailsComponent;
  let fixture: ComponentFixture<ChargeConfigDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChargeConfigDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChargeConfigDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
