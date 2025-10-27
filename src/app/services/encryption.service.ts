import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class EncryptionService {
  private readonly PASSWORD = environment.encryption.PASSWORD;
  private readonly IV_HEX = environment.encryption.IV_HEX;
  private readonly SALT_HEX = environment.encryption.SALT_HEX;

  // Obtiene subtleCrypto de manera segura
  private get subtleCrypto(): SubtleCrypto {
    const cryptoApi =
      (typeof window !== 'undefined' && window.crypto) ||
      (typeof globalThis !== 'undefined' && (globalThis as any).crypto);

    if (!cryptoApi || !cryptoApi.subtle) {
      throw new Error('Web Crypto API no está disponible en este entorno');
    }

    return cryptoApi.subtle;
  }

  private hexToBytes(hex: string): Uint8Array {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return bytes;
  }

  private async deriveKey(): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const salt = this.hexToBytes(this.SALT_HEX);

    const passwordKey = await this.subtleCrypto.importKey(
      'raw',
      encoder.encode(this.PASSWORD),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return this.subtleCrypto.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: 999,
        hash: 'SHA-512',
      },
      passwordKey,
      { name: 'AES-CBC', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async encryptData(plainText: string): Promise<string> {
    const iv = this.hexToBytes(this.IV_HEX);
    const key = await this.deriveKey();

    const encoded = new TextEncoder().encode(plainText);
    const encrypted = await this.subtleCrypto.encrypt(
      { name: 'AES-CBC', iv },
      key,
      encoded
    );

    // ArrayBuffer → Base64
    const encryptedBytes = new Uint8Array(encrypted);
    let binary = '';
    for (let i = 0; i < encryptedBytes.length; i++) {
      binary += String.fromCharCode(encryptedBytes[i]);
    }
    const base64Cipher = btoa(binary);

    // Adjuntar IV al inicio del cifrado
    return this.IV_HEX + base64Cipher;
  }
}
