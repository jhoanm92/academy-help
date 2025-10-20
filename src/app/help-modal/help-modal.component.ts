import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { EncryptionService } from '../services/encryption.service';
import { DecryptionService } from '../services/decryption.service';
import { Person } from '../models/person.model';

@Component({
  selector: 'app-help-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './help-modal.component.html',
  styleUrls: ['./help-modal.component.css']
})
export class HelpModalComponent implements OnInit {
  isLoading = false;
  generatedUrl: string = '';
  safeUrl: SafeResourceUrl | null = null;
  decryptedData: string | null = null;

  constructor(
    public activeModal: NgbActiveModal,
    private encryptionService: EncryptionService,
    private decryptionService: DecryptionService,
    private sanitizer: DomSanitizer
  ) {}

  async ngOnInit(): Promise<void> {
    // 👉 Genera la URL automáticamente al abrir el modal
    await this.generateUrl();
  }

  private async generateUrl() {
    try {
      this.isLoading = true;
      this.decryptedData = null;

      // 🔹 Ejemplo de persona JURÍDICA (puedes cambiar NATURAL si lo deseas)
      const person: Person = {
        person_type: 'JURIDICA',
        document_type: 'NIT',
        document_number: '800173155',
        user: 'SalaventasEH'
      };

      // 🔹 Estructura que exige Academia Alianza
      const plain = `${person.person_type}|${person.document_type}|${person.document_number}|${person.user ?? ''}`;

      // ✅ 1. Encriptar
      const encrypted = await this.encryptionService.encryptData(plain);

      // ✅ 2. Generar URL embebida segura
      this.generatedUrl = `https://academiaalianza.com.co/content/164/${encrypted}`;
      this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.generatedUrl);

      // ✅ 3. Desencriptar localmente (para mostrar en panel inferior)
      const decrypted = await this.decryptionService.decryptData(encrypted);
      this.decryptedData = decrypted;

      console.log('✅ URL generada:', this.generatedUrl);
    } catch (error) {
      console.error('❌ Error generando URL:', error);
    } finally {
      this.isLoading = false;
    }
  }
}
