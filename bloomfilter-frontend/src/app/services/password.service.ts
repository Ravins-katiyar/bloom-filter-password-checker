import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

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
  private apiUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);
  private readonly BACKEND_URL = this.apiUrl + "passwords";

  checkPassword(password: string): Observable<BackendCheckResponse> {
    return this.http.post<BackendCheckResponse>(`${this.BACKEND_URL}/check`, {
      password
    });
  }
}
