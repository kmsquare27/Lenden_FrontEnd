import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmoneyAllRequestListComponent } from './emoney-all-request-list.component';

describe('EmoneyAllRequestListComponent', () => {
  let component: EmoneyAllRequestListComponent;
  let fixture: ComponentFixture<EmoneyAllRequestListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmoneyAllRequestListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmoneyAllRequestListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
