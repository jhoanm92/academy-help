import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class DecryptionService {
  private readonly PASSWORD = environment.encryption.PASSWORD;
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
    const salt = this.hexToBytes(this.SALT_HEX);

    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(this.PASSWORD),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: 999,
        hash: 'SHA-512',
      },
      keyMaterial,
      { name: 'AES-CBC', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async decryptData(token: string): Promise<string> {
    try {
      const ivHex = token.substring(0, 32);
      const cipherBase64 = token.substring(32);

      const iv = this.hexToBytes(ivHex);
      const key = await this.deriveKey();

      const cipherBytes = Uint8Array.from(atob(cipherBase64), c => c.charCodeAt(0));
      const decrypted = await crypto.subtle.decrypt({ name: 'AES-CBC', iv }, key, cipherBytes);

      return new TextDecoder().decode(decrypted);
    } catch (err) {
      console.error('❌ Error desencriptando:', err);
      return '';
    }
  }
}
