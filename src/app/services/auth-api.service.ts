import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private apiUrl = 'https://api.alianza.com/auth'; // ejemplo

  constructor(private http: HttpClient) {}

  authenticate(encryptedPayload: string): Observable<any> {
    return this.http.post(this.apiUrl, { data: encryptedPayload });
  }
}
