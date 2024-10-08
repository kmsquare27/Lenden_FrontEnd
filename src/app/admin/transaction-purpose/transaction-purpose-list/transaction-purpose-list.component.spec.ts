import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionPurposeListComponent } from './transaction-purpose-list.component';

describe('TransactionPurposeListComponent', () => {
  let component: TransactionPurposeListComponent;
  let fixture: ComponentFixture<TransactionPurposeListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TransactionPurposeListComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(TransactionPurposeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
