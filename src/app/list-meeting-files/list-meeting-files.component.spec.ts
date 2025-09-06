import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListMeetingFilesComponent } from './list-meeting-files.component';

describe('ListMeetingFilesComponent', () => {
  let component: ListMeetingFilesComponent;
  let fixture: ComponentFixture<ListMeetingFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListMeetingFilesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListMeetingFilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
