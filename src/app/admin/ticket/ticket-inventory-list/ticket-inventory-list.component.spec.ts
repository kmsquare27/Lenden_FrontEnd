import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketInventoryListComponent } from './ticket-inventory-list.component';

describe('TicketInventoryListComponent', () => {
  let component: TicketInventoryListComponent;
  let fixture: ComponentFixture<TicketInventoryListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TicketInventoryListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TicketInventoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
