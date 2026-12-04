import { Component } from '@angular/core';
import { letteringSamples } from './lettering';

@Component({
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly samples = letteringSamples;
}
