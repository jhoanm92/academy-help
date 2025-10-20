import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HelpModalComponent } from '../help-modal/help-modal.component';

@Component({
  selector: 'app-help-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './help-button.component.html',
  styleUrls: ['./help-button.component.css']
})
export class HelpButtonComponent {
  constructor(private modalService: NgbModal) {}

  openHelp() {
    this.modalService.open(HelpModalComponent, { size: 'lg', centered: true });
  }
}
