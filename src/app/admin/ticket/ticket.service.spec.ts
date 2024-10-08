import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketService } from './ticket.service';

describe('TicketService', () => {
  let component: TicketService;
  let fixture: ComponentFixture<TicketService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TicketService ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TicketService);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
