import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DebitCardOperationsMakerCheckerRequestDetailsComponent } from './debit-card-operations-maker-checker-request-details.component';

describe('MakerCheckerRequestDetailsComponent', () => {
  let component: DebitCardOperationsMakerCheckerRequestDetailsComponent;
  let fixture: ComponentFixture<DebitCardOperationsMakerCheckerRequestDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsMakerCheckerRequestDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DebitCardOperationsMakerCheckerRequestDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
