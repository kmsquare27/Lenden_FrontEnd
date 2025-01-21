import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatePayoutRequestComponent } from './create-payout-request.component';

describe('CreatePayoutRequestComponent', () => {
  let component: CreatePayoutRequestComponent;
  let fixture: ComponentFixture<CreatePayoutRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreatePayoutRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreatePayoutRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
