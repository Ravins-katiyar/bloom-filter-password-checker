import { Component } from '@angular/core';
import { BloomFilterAnalyzer } from './components/bloom-filter-analyzer/bloom-filter-analyzer';

@Component({
  selector: 'app-root',
  imports: [BloomFilterAnalyzer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
