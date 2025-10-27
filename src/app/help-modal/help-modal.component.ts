import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { EncryptionService } from '../services/encryption.service';
import { DecryptionService } from '../services/decryption.service';
import { Person } from '../models/person.model';
import { environment } from '../environments/environment';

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
  generatedUrlExternal: string = '';
  safeUrl: SafeResourceUrl | null = null;
  encrypted: string = '';
  decryptedData: string | null = null;
  currentUrl: string | null = null;

  @ViewChild('iframeRef', { static: false })
  iframeRef!: ElementRef<HTMLIFrameElement>;

  constructor(
    public activeModal: NgbActiveModal,
    private encryptionService: EncryptionService,
    private decryptionService: DecryptionService,
    private sanitizer: DomSanitizer
  ) {}

  async ngOnInit(): Promise<void> {
    // 👉 Genera automáticamente la URL al abrir el modal
    await this.generateUrl();
  }

  /**
   * Genera la URL cifrada, la desencripta para verificación
   * y la convierte en una URL segura para el iframe.
   */
  private async generateUrl(): Promise<void> {
    if (typeof window === 'undefined' || !window.crypto?.subtle) {
      console.error('❌ Web Crypto API no está disponible en este entorno');
      return;
    }

    try {
      this.isLoading = true;
      this.decryptedData = null;

      const person: Person = {
        person_type: 'JURIDICA',
        document_type: 'NIT',
        document_number: '800173155',
        user: 'SalaventasEH'
      };

      const plain = `${person.person_type}|${person.document_type}|${person.document_number}|${person.user ?? ''}`;

      // 🔐 Cifrar los datos
      const encrypted = await this.encryptionService.encryptData(plain);

      this.encrypted = encrypted;
      // 🌐 Construir la URL final
      this.generatedUrl = `${environment.iframe.DOMINIO_ACADAMIA}${environment.iframe.CURSE_ID}/${encrypted}`;
      this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.generatedUrl);

      // 🔓 Desencriptar para validar
      const decrypted = await this.decryptionService.decryptData(encrypted);
      this.decryptedData = decrypted;

      console.log('✅ URL generada:', this.generatedUrl);
    } catch (error) {
      console.error('❌ Error generando URL:', error);
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Detecta cuando el iframe ha cargado y trata de obtener la URL interna.
   * Si hay restricciones CORS, se captura la excepción.
   */
  onFrameLoad(): void {
    try {
      const iframe = this.iframeRef.nativeElement;
      const newUrl = iframe.contentWindow?.location.href || null;
      this.currentUrl = newUrl;
      console.log('➡️ Nueva URL dentro del iframe:', newUrl);
    } catch (e) {
      console.warn('⚠️ No se pudo leer la URL del iframe (CORS):', e);
    }
  }

  openInNewTab(): void {
    this.generatedUrlExternal = `${environment.iframe.DOMINIO_IFRAME}${environment.iframe.CURSE_ID}/${this.encrypted}`;
    
    if (this.generatedUrlExternal) {
      window.open(this.generatedUrlExternal, '_blank', 'noopener,noreferrer');
    } else {
      console.warn('⚠️ No hay URL generada para abrir');
    }
  }
}
