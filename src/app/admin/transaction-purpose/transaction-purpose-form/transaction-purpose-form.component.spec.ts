import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionPurposeFormComponent } from './transaction-purpose-form.component';

describe('TransactionPurposeFormComponent', () => {
  let component: TransactionPurposeFormComponent;
  let fixture: ComponentFixture<TransactionPurposeFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionPurposeFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionPurposeFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
