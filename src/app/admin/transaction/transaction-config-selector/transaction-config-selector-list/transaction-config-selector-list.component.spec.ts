import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionConfigSelectorListComponent } from './transaction-config-selector-list.component';

describe('TransactionConfigSelectorListComponent', () => {
  let component: TransactionConfigSelectorListComponent;
  let fixture: ComponentFixture<TransactionConfigSelectorListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionConfigSelectorListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionConfigSelectorListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
