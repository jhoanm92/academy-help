import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class EncryptionService {
  private readonly PASSWORD = environment.encryption.PASSWORD;
  private readonly IV_HEX = environment.encryption.IV_HEX; // 🔹 Fijo
  private readonly SALT_HEX = environment.encryption.SALT_HEX;

  private hexToBytes(hex: string): Uint8Array {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return bytes;
  }

  private async deriveKey(): Promise<CryptoKey> {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(this.PASSWORD),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    const salt = this.hexToBytes(this.SALT_HEX);

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: 999, // ✅ Especificación Alianza
        hash: 'SHA-512',
      },
      keyMaterial,
      { name: 'AES-CBC', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async encryptData(plainText: string): Promise<string> {
    const iv = this.hexToBytes(this.IV_HEX); // 🔹 IV fijo
    const key = await this.deriveKey();

    const encoded = new TextEncoder().encode(plainText);
    const encrypted = await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, key, encoded);

    const encryptedBytes = new Uint8Array(encrypted);
    const base64Cipher = this.toBase64(encryptedBytes);

    // ✅ Token = IV (32 caracteres hex) + Base64 estándar
    return this.IV_HEX + base64Cipher;
  }

  private toBase64(bytes: Uint8Array): string {
    let binary = '';
    bytes.forEach(b => binary += String.fromCharCode(b));
    return btoa(binary); // ⚠️ Base64 estándar (no URL-safe)
  }
}
