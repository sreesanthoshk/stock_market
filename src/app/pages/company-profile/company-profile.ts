import { Component, OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

import { Sidebar } from '../../layout/sidebar/sidebar.component';
import { Navbar } from '../../layout/navbar/navbar.component';

import { FinnhubService } from '../../core/services/finnhub.service';

@Component({
  selector: 'app-company-profile',
  standalone: true,
  imports: [
    CommonModule,
    Sidebar,
    Navbar
  ],
  templateUrl: './company-profile.html',
  styleUrl: './company-profile.scss'
})
export class CompanyProfile implements OnInit {

  company: any = null;

  selectedSymbol = '';

  isLoading = false;

  errorMessage = '';
  searchResults: any[] = [];

showDropdown = false;

  constructor(
    private finnhub: FinnhubService,
    private router: Router,
     private cdr: ChangeDetectorRef
  ) {}

 ngOnInit() {

  this.loadCurrentProfile();

  this.router.events
    .pipe(
      filter(
        event => event instanceof NavigationEnd
      )
    )
    .subscribe(() => {

      this.loadCurrentProfile();

    });

}

  loadProfile(): void {

    this.isLoading = true;

    this.errorMessage = '';

    this.finnhub
      .getCompanyProfile(this.selectedSymbol)
      .subscribe({

        next: (data: any) => {

  console.log(data);

  this.company = {
    ...data
  };

  this.isLoading = false;

  setTimeout(() => {

    this.cdr.detectChanges();

  }, 10);

},

        error: (err: any) => {

          console.error(err);

          this.errorMessage =
            'Failed to load company profile';

          this.isLoading = false;
        }
      });
  }
  loadCurrentProfile() {

  this.selectedSymbol =
    localStorage.getItem('selectedSymbol') || 'AAPL';
    setTimeout(() => {

          this.cdr.detectChanges();

        }, 100);

  this.loadProfile();
}
onSearch(keyword: string) {

  this.finnhub
    .searchSymbol(keyword)
    .subscribe({

      next: (response: any) => {

        this.searchResults =

          (response.result || [])

          .filter(
            (item: any) =>
              item.description
          )

          .slice(0, 10);

        this.showDropdown =
          this.searchResults.length > 0;

        setTimeout(() => {

          this.cdr.detectChanges();

        }, 10);

      }

    });

}
selectStock(stock: any) {

  this.selectedSymbol =
    stock.symbol;

  this.showDropdown = false;

  localStorage.setItem(
    'selectedSymbol',
    stock.symbol
  );
  setTimeout(() => {

          this.cdr.detectChanges();

        }, 10);
  this.loadProfile();

}
}