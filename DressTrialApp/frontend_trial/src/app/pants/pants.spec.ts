import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PantsComponent } from './pants';

describe('Pants', () => {
  let component: PantsComponent;
  let fixture: ComponentFixture<PantsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PantsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PantsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
