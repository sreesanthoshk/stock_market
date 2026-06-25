import {
  Component,
  OnInit
} from '@angular/core';
import { forkJoin } from 'rxjs';
import {
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule }
from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  interval,
  Subscription
} from 'rxjs';
import { Sidebar }
from '../../layout/sidebar/sidebar.component';

import { PortfolioService }
from '../../core/services/portfolio.service';
import { FinnhubService }
from '../../core/services/finnhub.service';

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
export class Portfolio
implements OnInit {

  holdings: any[] = [];
pollSubscription!: Subscription;
  constructor(
    private portfolio:
    PortfolioService,
    private finnhub:
    FinnhubService,
    private cdr:
    ChangeDetectorRef
  ) {}
totalInvested = 0;

currentValue = 0;

profitLoss = 0;
  ngOnInit() {

    this.loadPortfolio();

this.pollSubscription =

  interval(15000)
  .subscribe(() => {

    this.loadPortfolio();

  });

  }

  loadPortfolio() {

  this.portfolio
    .getPortfolio()
    .subscribe({

      next: (data: any) => {

        this.holdings = data;

        const requests =

          this.holdings.map(

            (stock: any) =>

              this.finnhub.getQuote(
                stock.symbol
              )

          );

        forkJoin(requests)
          .subscribe({

            next: (quotes: any[]) => {

              this.totalInvested = 0;

              this.currentValue = 0;

              this.holdings.forEach(

                (
                  stock: any,
                  index: number
                ) => {

                  stock.currentPrice =
                    quotes[index].c;

                  stock.invested =

                    stock.quantity *
                    stock.buy_price;

                  stock.currentValue =

                    stock.quantity *
                    stock.currentPrice;

                  stock.pnl =

                    stock.currentValue -
                    stock.invested;

                  this.totalInvested +=
                    stock.invested;

                  this.currentValue +=
                    stock.currentValue;

                }

              );
              setTimeout(() => {

    this.cdr.detectChanges();

  }, 10);

              this.profitLoss =

                this.currentValue -
                this.totalInvested;

            }

          });

      }

    });

}
sellStock(stock: any) {

  const payload = {

    symbol: stock.symbol,

    quantity: stock.tradeQty || 1,

    buy_price: stock.buy_price

  };

  this.portfolio
    .sellStock(payload)
    .subscribe({

      next: () => {

        stock.tradeQty = null;

        this.loadPortfolio();

      }

    });

}
buyMore(stock: any) {

  const payload = {

    symbol: stock.symbol,

    quantity:
      stock.tradeQty || 1,

    buy_price:
      stock.currentPrice

  };

  this.portfolio
    .buyStock(payload)
    .subscribe({

      next: () => {

        this.loadPortfolio();

      }

    });

}
ngOnDestroy() {

  if(this.pollSubscription) {

    this.pollSubscription.unsubscribe();

  }

}
}