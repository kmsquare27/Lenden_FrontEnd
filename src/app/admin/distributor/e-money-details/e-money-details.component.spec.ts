import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EMoneyDetailsComponent } from './e-money-details.component';

describe('EMoneyDetailsComponent', () => {
  let component: EMoneyDetailsComponent;
  let fixture: ComponentFixture<EMoneyDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EMoneyDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EMoneyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
