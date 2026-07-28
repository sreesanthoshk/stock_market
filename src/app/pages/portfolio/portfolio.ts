import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, interval, Subscription, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Sidebar } from '../../layout/sidebar/sidebar.component';
import { PortfolioService } from '../../core/services/portfolio.service';
import { FinnhubService } from '../../core/services/finnhub.service';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    Sidebar
  ],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss'
})
export class Portfolio implements OnInit, OnDestroy {
  holdings: any[] = [];
  pollSubscription!: Subscription;
  totalInvested = 0;
  currentValue = 0;
  profitLoss = 0;

  constructor(
    private portfolio: PortfolioService,
    private finnhub: FinnhubService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadPortfolio();

    this.pollSubscription = interval(15000).subscribe(() => {
      this.loadPortfolio();
    });
  }

  loadPortfolio() {
    this.portfolio.getPortfolio().subscribe({
      next: (data: any) => {
        this.holdings = data || [];

        if (!this.holdings || this.holdings.length === 0) {
          this.totalInvested = 0;
          this.currentValue = 0;
          this.profitLoss = 0;
          this.cdr.detectChanges();
          return;
        }

        const requests = this.holdings.map((stock: any) =>
          this.finnhub.getQuote(stock.symbol).pipe(
            catchError(() => of({ c: stock.buy_price }))
          )
        );

        forkJoin(requests).subscribe({
          next: (quotes: any[]) => {
            this.totalInvested = 0;
            this.currentValue = 0;

            this.holdings.forEach((stock: any, index: number) => {
              const currentPrice = (quotes[index] && quotes[index].c) ? quotes[index].c : stock.buy_price;
              stock.currentPrice = currentPrice;
              stock.invested = stock.quantity * stock.buy_price;
              stock.currentValue = stock.quantity * stock.currentPrice;
              stock.pnl = stock.currentValue - stock.invested;

              this.totalInvested += stock.invested;
              this.currentValue += stock.currentValue;
            });

            this.profitLoss = this.currentValue - this.totalInvested;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error fetching quotes', err);
            this.cdr.detectChanges();
          }
        });
      },
      error: (err) => {
        console.error('Error fetching portfolio', err);
      }
    });
  }

  sellStock(stock: any) {
    const qty = Number(stock.tradeQty);
    if (!stock.tradeQty || isNaN(qty) || qty <= 0) {
      alert('Please enter a valid quantity to sell');
      return;
    }
    if (qty > stock.quantity) {
      alert(`Cannot sell ${qty} shares. You only own ${stock.quantity} shares.`);
      return;
    }

    const payload = {
      symbol: stock.symbol,
      quantity: qty,
      buy_price: Number(stock.buy_price)
    };

    this.portfolio.sellStock(payload).subscribe({
      next: () => {
        stock.tradeQty = null;
        this.loadPortfolio();
      },
      error: (err) => {
        console.error('Sell error', err);
        alert('Failed to sell stock: ' + (err.error?.detail || err.message || 'Error'));
      }
    });
  }

  buyMore(stock: any) {
    const qty = Number(stock.tradeQty);
    if (!stock.tradeQty || isNaN(qty) || qty <= 0) {
      alert('Please enter a valid quantity to buy');
      return;
    }

    const payload = {
      symbol: stock.symbol,
      quantity: qty,
      buy_price: Number(stock.currentPrice || stock.buy_price)
    };

    this.portfolio.buyStock(payload).subscribe({
      next: () => {
        stock.tradeQty = null;
        this.loadPortfolio();
      },
      error: (err) => {
        console.error('Buy error', err);
        alert('Failed to buy stock: ' + (err.error?.detail || err.message || 'Error'));
      }
    });
  }

  ngOnDestroy() {
    if (this.pollSubscription) {
      this.pollSubscription.unsubscribe();
    }
  }
}