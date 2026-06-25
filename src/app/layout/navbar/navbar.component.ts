import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class Navbar {

  @Input()
  searchResults: any[] = [];

  @Input()
  showDropdown = false;

  @Output()
search =
  new EventEmitter<string>();

@Output()
stockSelected =
  new EventEmitter<any>();

searchText = '';

searchStock() {

  if (this.searchText.length >= 2) {

    this.search.emit(
      this.searchText
    );

  }

}

selectStock(stock: any) {

  this.searchText =
    stock.description;

  this.stockSelected.emit(
    stock
  );

}
}