import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HelpButtonComponent } from './help-button/help-button.component';
import { HelpModalComponent } from './help-modal/help-modal.component';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HelpButtonComponent, HelpModalComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'academy-help';
}
