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

  private getCipherConfig(): {
    mode: typeof CryptoJS.mode.ECB;
    padding: typeof CryptoJS.pad.Pkcs7;
    encoding: typeof CryptoJS.enc.Utf8;
  } {
    return {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
      encoding: CryptoJS.enc.Utf8,
    };
  }

  encrypt(data: string): string {
    try {
      if (!data) {
        throw new Error('Data cannot be empty');
      }

      const key = this.generateKey();
      const config = this.getCipherConfig();

      if (this.KEY_ALGORITHM !== 'AES') {
        throw new Error('Unsupported algorithm');
      }

      const encrypted = CryptoJS.AES.encrypt(data, key, config);
      return encrypted.toString();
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
      const config = this.getCipherConfig();

      if (this.KEY_ALGORITHM !== 'AES') {
        throw new Error('Unsupported algorithm');
      }

      const decrypted = CryptoJS.AES.decrypt(encryptedData, key, config);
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
