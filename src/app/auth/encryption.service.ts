import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EncryptionService {
  private readonly KEY_ALGORITHM = environment.keyAlgorithm;
  private readonly secretKey: string = environment.secretKey;

  constructor() {}

  private generateKey(): CryptoJS.lib.WordArray {
    const keyHash = CryptoJS.algo.SHA256.create()
      .update(this.secretKey)
      .finalize();

    const keyHex = keyHash.toString(CryptoJS.enc.Hex).substring(0, 32);
    return CryptoJS.enc.Hex.parse(keyHex);
  }

  private generateIv(): CryptoJS.lib.WordArray {
    return CryptoJS.lib.WordArray.random(16);
  }

  encrypt(data: string): string {
    try {
      if (!data) {
        throw new Error('Data cannot be empty');
      }

      const key = this.generateKey();
      const iv = this.generateIv();

      // Use CBC mode with Pkcs7 padding
      const encrypted = CryptoJS.AES.encrypt(data, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });

      // Prepend IV to the encrypted data
      const combined = iv.concat(encrypted.ciphertext);
      return combined.toString(CryptoJS.enc.Base64);
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Encryption failed');
    }
  }

  decrypt(encryptedData: string): string {
    try {
      if (!encryptedData) {
        throw new Error('Encrypted data cannot be empty');
      }

      const key = this.generateKey();

      // Decode from Base64
      const combined = CryptoJS.enc.Base64.parse(encryptedData);

      // Extract IV (first 16 bytes)
      const iv = CryptoJS.lib.WordArray.create(combined.words.slice(0, 4)); // 4 words = 16 bytes
      const ciphertext = CryptoJS.lib.WordArray.create(combined.words.slice(4));

      // Use CBC mode with Pkcs7 padding
      const decrypted = CryptoJS.AES.decrypt(
        { ciphertext: ciphertext } as CryptoJS.lib.CipherParams,
        key,
        {
          iv: iv,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7,
        }
      );

      const result = decrypted.toString(CryptoJS.enc.Utf8);

      if (!result) {
        throw new Error('Decryption produced empty result');
      }

      return result;
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Decryption failed');
    }
  }
}
