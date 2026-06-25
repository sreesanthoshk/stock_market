import { Component, OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';

import { Sidebar } from '../../layout/sidebar/sidebar.component';
import { Navbar } from '../../layout/navbar/navbar.component';
import { FinnhubService } from '../../core/services/finnhub.service';

@Component({
  selector: 'app-scanner',
  standalone: true,
  imports: [
    CommonModule,
    Navbar,
    Sidebar
  ],
  templateUrl: './scanner.html',
  styleUrl: './scanner.scss'
})
export class Scanner implements OnInit {

  stocks: any[] = [];

  filteredStocks: any[] = [];

  isLoading = false;
  searchResults: any[] = [];

showDropdown = false;
selectedStock: any = null;

  constructor(
    private finnhub: FinnhubService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {

    this.loadStocks();

  }

  loadStocks() {

    this.isLoading = true;

    const symbols = [

      'AAPL',
      'MSFT',
      'NVDA',
      'TSLA',
      'AMD',
      'AMZN',
      'META',
      'NFLX',
      'GOOGL',
      'INTC'

    ];

    const requests =

      symbols.map(

        symbol =>

          this.finnhub.getQuote(symbol)

      );

    forkJoin(requests)
      .subscribe({

        next: (responses: any[]) => {

          this.stocks =

            responses.map(

              (item, index) => ({

                symbol: symbols[index],

                price: item.c,

                change: item.dp,

                signal:

  item.dp > 2

    ? 'Uptrend'

    : item.dp < -2

    ? 'Downtrend'

    : 'Neutral'

              })

            );

          this.filteredStocks =
            [...this.stocks];

          this.isLoading = false;
          setTimeout(() => {

    this.cdr.detectChanges();

  }, 10);



        },

        error: (err: any) => {

          console.error(err);

          this.isLoading = false;

        }

      });

  }

  showGainers() {

    this.filteredStocks =

      [...this.stocks]
        .filter(stock => stock.change > 0)
        .sort((a, b) => b.change - a.change);

  }

  showLosers() {

    this.filteredStocks =

      [...this.stocks]
        .filter(stock => stock.change < 0)
        .sort((a, b) => a.change - b.change);

  }

  showMostActive() {

    this.filteredStocks =

      [...this.stocks]
        .sort((a, b) =>

          Math.abs(b.change) -
          Math.abs(a.change)

        );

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

        }, 100);

      }

    });

}
selectStock(stock: any) {

  this.showDropdown = false;

  localStorage.setItem(
    'selectedSymbol',
    stock.symbol
  );

  this.finnhub
    .getQuote(stock.symbol)
    .subscribe({

      next: (data: any) => {

        this.selectedStock = {

  symbol: stock.symbol,

  price: data.c,

  change: data.dp,

  signal:

    data.dp > 2

      ? 'Uptrend'

      : data.dp < -2

      ? 'Downtrend'

      : 'Neutral'

};
        setTimeout(() => {

          this.cdr.detectChanges();

        }, 10);

      }

    });

}

}