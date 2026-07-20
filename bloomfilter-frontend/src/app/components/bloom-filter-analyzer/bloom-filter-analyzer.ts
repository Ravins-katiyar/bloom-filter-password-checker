import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { lastValueFrom } from 'rxjs';
import { PasswordService } from '../../services/password.service';

interface HashInfo {
  seed: number;
  input: string;
  sha256Hex: string;
  signedInt: number;
  index: number;
  bitValue: boolean;
  probeStatus: 'idle' | 'probing' | 'found' | 'missing';
}

interface BackendHashProbe {
  seed: number;
  input: string;
  sha256Hex: string;
  signedInt: number;
  index: number;
  bitValue: boolean;
}

interface BackendCheckResponse {
  weak: boolean;
  message: string;
  sha1Hash: string;
  probes: BackendHashProbe[];
}

interface StrengthInfo {
  score: number;
  label: string;
  color: string;
  feedback: string[];
}

@Component({
  selector: 'app-bloom-filter-analyzer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bloom-filter-analyzer.html',
  styleUrl: './bloom-filter-analyzer.css'
})
export class BloomFilterAnalyzer {
  private readonly passwordService = inject(PasswordService);
  private readonly cdr = inject(ChangeDetectorRef);
  
  // Bloom Filter Constants
  protected readonly BIT_ARRAY_SIZE = 1437758;
  protected readonly HASH_FUNCTIONS_COUNT = 10;

  // State variables
  protected password = '';
  protected passwordVisible = false;
  protected loading = false;
  protected simulating = false;
  protected error: string | null = null;
  protected result: { weak: boolean; message: string } | null = null;
  
  // Strengths and hashes
  protected strength: StrengthInfo = { score: 0, label: 'None', color: '#64748b', feedback: [] };
  protected sha1Hash = '';
  protected hashes: HashInfo[] = [];
  
  // Animation state
  protected activeProbeIndex = -1;
  protected showEarlyExitNotice = false;
  protected earlyExitSeed = -1;

  // Calculates password strength in real-time as user types
  protected onPasswordInput(): void {
    this.strength = this.checkStrength(this.password);
    
    // Clear results if password is empty
    if (!this.password) {
      this.result = null;
      this.hashes = [];
      this.sha1Hash = '';
      this.error = null;
      this.showEarlyExitNotice = false;
    }
  }

  // Toggles password visibility in the input
  protected togglePasswordVisibility(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  // Analyzes the password by querying backend and running the simulator
  protected async analyzePassword(): Promise<void> {
    if (!this.password) return;

    this.loading = true;
    this.simulating = false;
    this.error = null;
    this.result = null;
    this.showEarlyExitNotice = false;
    this.earlyExitSeed = -1;
    this.cdr.detectChanges();

    try {
      // Step 1: Query the Spring Boot backend to retrieve all calculation projections & actual bit states
      const response = await lastValueFrom(
        this.passwordService.checkPassword(this.password)
      );

      if (response) {
        this.sha1Hash = response.sha1Hash;
        this.hashes = response.probes.map(p => ({
          ...p,
          probeStatus: 'idle'
        }));

        // Stop the loading indicator immediately when the response is successfully received
        this.loading = false;
        this.cdr.detectChanges();
        
        // Start the simulation state
        this.simulating = true;
        this.cdr.detectChanges();

        // Step 2: Run the bit-probing visual simulation using backend-computed true bit values
        await this.runProbingSimulation(response.weak, response.message);
      } else {
        throw new Error('Empty response received from backend');
      }

    } catch (err: any) {
      console.error('Error contacting Bloom Filter API:', err);
      this.loading = false;
      this.error = 'Unable to connect to Spring Boot backend. Running in local simulator mode.';
      this.cdr.detectChanges();
      
      // Fallback: Compute hashes locally and simulate bit states based on password strength
      this.sha1Hash = await this.fallbackComputeSha1(this.password);
      const mockWeak = this.strength.score <= 2;
      const mockMessage = mockWeak 
        ? 'Password is weak (Simulated: found in Bloom Filter)' 
        : 'Password is safe (Simulated: not found in Bloom Filter)';
        
      this.hashes = await this.fallbackCalculateBloomIndices(this.sha1Hash, mockWeak);
      
      this.simulating = true;
      this.cdr.detectChanges();
      await this.runProbingSimulation(mockWeak, mockMessage);
    } finally {
      this.loading = false;
      this.simulating = false;
      this.cdr.detectChanges();
    }
  }

  // Run the visual step-by-step probing of each index in the UI
  private async runProbingSimulation(isWeak: boolean, finalMessage: string): Promise<void> {
    // Reset probe statuses to idle
    this.hashes.forEach(h => h.probeStatus = 'idle');
    this.cdr.detectChanges();
    
    for (let i = 0; i < this.hashes.length; i++) {
      this.activeProbeIndex = i;
      this.hashes[i].probeStatus = 'probing';
      this.cdr.detectChanges();
      
      // Delay to make visual progress readable (250ms per probe)
      await this.delay(250);
      
      if (!this.hashes[i].bitValue) {
        // Bit is 0 - trigger early exit
        this.hashes[i].probeStatus = 'missing';
        this.earlyExitSeed = i;
        this.showEarlyExitNotice = true;
        this.activeProbeIndex = -1;
        this.cdr.detectChanges();
        break;
      } else {
        // Bit is 1
        this.hashes[i].probeStatus = 'found';
        this.cdr.detectChanges();
      }
    }

    this.activeProbeIndex = -1;
    this.result = {
      weak: isWeak,
      message: finalMessage
    };
    this.cdr.detectChanges();
  }

  // Helper function for artificial delay
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Fallback SHA-1 computation if backend is offline
  private async fallbackComputeSha1(value: string): Promise<string> {
    const msgUint8 = new TextEncoder().encode(value);
    const hashBuffer = await crypto.subtle.digest('SHA-1', msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  // Fallback Bloom Filter index generation if backend is offline
  private async fallbackCalculateBloomIndices(sha1Hash: string, mockWeak: boolean): Promise<HashInfo[]> {
    const infos: HashInfo[] = [];
    const failSeed = mockWeak ? -1 : Math.floor(Math.random() * 5) + 3; // Seed 3..7 will fail
    
    for (let seed = 0; seed < this.HASH_FUNCTIONS_COUNT; seed++) {
      const inputStr = sha1Hash + seed;
      const msgUint8 = new TextEncoder().encode(inputStr);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
      const hashBytes = new Uint8Array(hashBuffer);
      
      let hash = 0;
      for (let i = 0; i < 4; i++) {
        hash = (hash << 8) | hashBytes[i];
      }
      
      const index = Math.abs(hash % this.BIT_ARRAY_SIZE);
      const sha256Hex = Array.from(hashBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      
      // If mockWeak is true, all bits are 1 (true).
      // If false, the failSeed (and potentially others) will be 0 (false).
      const bitValue = mockWeak ? true : (seed !== failSeed);
      
      infos.push({
        seed,
        input: inputStr,
        sha256Hex,
        signedInt: hash,
        index,
        bitValue,
        probeStatus: 'idle'
      });
    }
    
    return infos;
  }

  // Checks basic password properties
  private checkStrength(pass: string): StrengthInfo {
    if (!pass) {
      return { score: 0, label: 'None', color: '#64748b', feedback: [] };
    }

    let score = 0;
    const feedback: string[] = [];

    if (pass.length >= 8) {
      score += 1;
    } else {
      feedback.push('Must be at least 8 characters long');
    }

    if (/[A-Z]/.test(pass)) {
      score += 1;
    } else {
      feedback.push('Include uppercase letters');
    }

    if (/[a-z]/.test(pass)) {
      score += 1;
    } else {
      feedback.push('Include lowercase letters');
    }

    if (/[0-9]/.test(pass)) {
      score += 1;
    } else {
      feedback.push('Include numbers');
    }

    if (/[^A-Za-z0-9]/.test(pass)) {
      score += 1;
    } else {
      feedback.push('Include special characters');
    }

    let label = 'Very Weak';
    let color = '#ef4444'; // Red

    if (score === 5) {
      label = 'Strong';
      color = '#10b981'; // Emerald
    } else if (score >= 4) {
      label = 'Good';
      color = '#3b82f6'; // Blue
    } else if (score >= 3) {
      label = 'Fair';
      color = '#f59e0b'; // Amber
    } else if (score >= 2) {
      label = 'Weak';
      color = '#f97316'; // Orange
    }

    return { score, label, color, feedback };
  }
}
