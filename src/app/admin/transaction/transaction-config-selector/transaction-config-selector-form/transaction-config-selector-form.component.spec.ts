import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionConfigSelectorFormComponent } from './transaction-config-selector-form.component';

describe('TransactionConfigSelectorFormComponent', () => {
  let component: TransactionConfigSelectorFormComponent;
  let fixture: ComponentFixture<TransactionConfigSelectorFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionConfigSelectorFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionConfigSelectorFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
