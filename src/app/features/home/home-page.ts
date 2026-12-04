import { Component } from '@angular/core';
import { wordmarkLetters } from './lettering';

@Component({
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly letters = wordmarkLetters;
}
