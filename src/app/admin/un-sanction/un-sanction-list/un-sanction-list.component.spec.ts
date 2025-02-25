import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnSanctionListComponent } from './un-sanction-list.component';

describe('UnSanctionListComponent', () => {
  let component: UnSanctionListComponent;
  let fixture: ComponentFixture<UnSanctionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UnSanctionListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnSanctionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
