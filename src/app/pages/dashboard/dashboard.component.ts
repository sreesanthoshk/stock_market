import {
  Component,
  OnInit,
  OnDestroy,ChangeDetectorRef
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Sidebar } from '../../layout/sidebar/sidebar.component';
import { Navbar } from '../../layout/navbar/navbar.component';
import { StockService } from '../../core/services/stock.service';
import { WatchlistService } from '../../core/services/watchlist';
import { PortfolioService } from '../../core/services/portfolio.service';
import { FinnhubService } from '../../core/services/finnhub.service';
import { interval, Subscription } from 'rxjs';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexYAxis,
  ApexGrid,
  NgApexchartsModule
} from 'ng-apexcharts';

import { ApexStroke } from 'apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  grid: ApexGrid;
  stroke: ApexStroke;
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    Sidebar,
    Navbar,
    NgApexchartsModule,
    FormsModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent
implements OnInit, OnDestroy {

  chartOptions!: ChartOptions;

  stockData: any;
  selectedSymbol = '';
  quantity = 1;
  isLoading = false;

  errorMessage = '';

  searchText = '';

  searchResults: any[] = [];

  showDropdown = false;
  pollSubscription!: Subscription;

  constructor(
  private stockService: StockService,
  private watchlist: WatchlistService,
  private finnhub: FinnhubService,
  private cdr: ChangeDetectorRef,
  private portfolio:PortfolioService,
  private portfolioService:
PortfolioService
) {

    this.chartOptions = {

      series: [
        {
          name: 'Price',
          data: [150, 155, 148, 160, 158, 165, 170]
        }
      ],

      chart: {
        type: 'line',
        height: 350,
        foreColor: '#ffffff',
        toolbar: {
          show: false
        }
      },

      xaxis: {
        categories: [
          'Mon',
          'Tue',
          'Wed',
          'Thu',
          'Fri',
          'Sat',
          'Sun'
        ]
      },

      yaxis: {
        labels: {
          style: {
            colors: ['#ffffff']
          }
        }
      },

      grid: {
        borderColor: '#475569'
      },

      stroke: {
        curve: 'smooth',
        width: 4
      }

    };

  }

 ngOnInit(): void {

  this.stockData = null;

}
  loadQuote() {

  this.isLoading = true;

  this.errorMessage = '';

  this.finnhub
    .getQuote(this.selectedSymbol)
    .subscribe({

      next: (data: any) => {

        console.log(data);

        this.stockData = {

          '01. symbol': this.selectedSymbol,

          '05. price': data.c,

          '09. change': data.d,

          '10. change percent': data.dp + '%'

        };

        const price = Number(data.c);

        this.chartOptions = {

          ...this.chartOptions,

          series: [
            {
              name: this.selectedSymbol,
              data: [
                price - 5,
                price - 4,
                price - 3,
                price - 2,
                price - 1,
                price,
                price + 1
              ]
            }
          ]

        };

        this.isLoading = false;
        setTimeout(() => {

    this.cdr.detectChanges();

  }, 10);


      },

      error: (err: any) => {

        console.error(err);

        this.errorMessage =
          'Failed to load stock data';

        this.isLoading = false;

      }

    });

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

  this.selectedSymbol =
    stock.symbol;

  localStorage.setItem(
    'selectedSymbol',
    stock.symbol
  );

  this.showDropdown = false;

  this.loadQuote();


  if (this.pollSubscription) {

    this.pollSubscription.unsubscribe();

  }

  this.pollSubscription =

    interval(10000).subscribe(() => {

      this.loadQuote();

    });

}
ngOnDestroy(): void {

  if (this.pollSubscription) {

    this.pollSubscription.unsubscribe();

  }

}

addToWatchlist() {

  const change =

    Number(
      this.stockData?.['09. change']
    );

  let signal = 'Neutral';

  if (change > 0) {

    signal = 'Uptrend';

  }

  else if (change < 0) {

    signal = 'Downtrend';

  }

  const stock = {

    symbol: this.selectedSymbol,

    price:
      this.stockData?.['05. price'] || 0,

    signal

  };

  this.watchlist.addStock(stock);

}
buyStock() {
  if (this.quantity <= 0) {
    alert('Enter valid quantity');
    return;
  }

  const rawPrice = this.stockData ? (this.stockData['05. price'] || this.stockData['c'] || this.stockData['price']) : null;
  const parsedPrice = rawPrice ? parseFloat(rawPrice) : 100.0;

  const stock = {
    symbol: this.selectedSymbol || 'AAPL',
    quantity: Number(this.quantity),
    buy_price: isNaN(parsedPrice) ? 100.0 : parsedPrice
  };

  this.portfolio.buyStock(stock).subscribe({
    next: () => {
      alert(`${this.quantity} shares of ${stock.symbol} purchased!`);
    },
    error: (err) => {
      console.error('Buy stock error:', err);
      alert('Failed to buy stock: ' + (err.error?.detail || err.message || 'Error occurred'));
    }
  });
}

sellStock() {
  if (this.quantity <= 0) {
    alert('Enter valid quantity');
    return;
  }

  const rawPrice = this.stockData ? (this.stockData['05. price'] || this.stockData['c'] || this.stockData['price']) : null;
  const parsedPrice = rawPrice ? parseFloat(rawPrice) : 100.0;

  const stock = {
    symbol: this.selectedSymbol || 'AAPL',
    quantity: Number(this.quantity),
    buy_price: isNaN(parsedPrice) ? 100.0 : parsedPrice
  };

  this.portfolioService.sellStock(stock).subscribe({
    next: () => {
      alert(`${this.quantity} shares of ${stock.symbol} sold!`);
    },
    error: (err) => {
      console.error('Sell stock error:', err);
      alert('Failed to sell stock: ' + (err.error?.detail || err.message || 'Error occurred'));
    }
  });
}

}