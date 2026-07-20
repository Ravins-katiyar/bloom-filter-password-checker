import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BackendHashProbe {
  seed: number;
  input: string;
  sha256Hex: string;
  signedInt: number;
  index: number;
  bitValue: boolean;
}

export interface BackendCheckResponse {
  weak: boolean;
  message: string;
  sha1Hash: string;
  probes: BackendHashProbe[];
}

@Injectable({
  providedIn: 'root'
})
export class PasswordService {
  private readonly http = inject(HttpClient);
  private readonly BACKEND_URL = 'http://localhost:8080/api/passwords';

  checkPassword(password: string): Observable<BackendCheckResponse> {
    return this.http.post<BackendCheckResponse>(`${this.BACKEND_URL}/check`, {
      password
    });
  }
}
