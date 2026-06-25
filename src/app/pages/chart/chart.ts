import { Component, OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgApexchartsModule } from 'ng-apexcharts';
import { Sidebar } from '../../layout/sidebar/sidebar.component';
import { Navbar } from '../../layout/navbar/navbar.component';
import { FinnhubService }
from '../../core/services/finnhub.service';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexYAxis,
  ApexGrid,
  ApexStroke
} from 'ng-apexcharts';

import { StockService } from '../../core/services/stock.service';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  grid: ApexGrid;
  stroke: ApexStroke;
};

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [
    CommonModule,
    NgApexchartsModule,
    Sidebar,
    Navbar
  ],
  templateUrl: './chart.html',
  styleUrl: './chart.scss'
})
export class ChartComponent implements OnInit {

  selectedSymbol = '';

  chartOptions!: ChartOptions;

  isLoading = false;

  errorMessage = '';
  searchResults: any[] = [];
  selectedDays = 30;
currentPrice = 0;

changePercent = 0;

signal = '';
showDropdown = false;

  constructor(
    private stockService: StockService,
    private cdr: ChangeDetectorRef,
    private finnhub: FinnhubService
  ) {}

  ngOnInit() {

  this.selectedSymbol =
    localStorage.getItem('selectedSymbol')
    || 'AAPL';

  console.log(
    'Selected Symbol:',
    this.selectedSymbol
  );

  this.loadChart();

}
loadChart() {

  console.log('Loading chart for:', this.selectedSymbol);

  this.isLoading = true;
  this.errorMessage = '';

  this.stockService
    .getHistoricalData(this.selectedSymbol)
    .subscribe({

      next: (response: any) => {

        console.log('FULL RESPONSE:', response);

        if (response['Error Message']) {

          this.errorMessage =
            'Invalid Symbol';

          this.isLoading = false;
          return;
        }

        if (response['Note']) {

          this.errorMessage =
            'Alpha Vantage API limit reached';

          this.isLoading = false;
          return;
        }

        const series =
          response['Time Series (Daily)'];

        if (!series) {

          this.errorMessage =
            'No chart data found';

          this.isLoading = false;
          return;
        }

        const dates =
  Object.keys(series)
    .slice(0, this.selectedDays)
    .reverse();

        const prices =
          dates.map(date =>
            Number(
              series[date]['4. close']
            )
          );

        this.chartOptions = {
          

          series: [
            {
              name: this.selectedSymbol,
              data: prices
            }
          ],

          chart: {
            type: 'line',
            height: 450,
            foreColor: '#ffffff'
          },

          xaxis: {
            categories: dates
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
            width: 3
          }
          
        };
        console.log(this.chartOptions);
        console.log('Chart Created');

        this.currentPrice =
          prices[prices.length - 1];

        this.changePercent =
          (
            (
              prices[prices.length - 1]
              -
              prices[0]
            )
            /
            prices[0]
          ) * 100;

        this.signal =
          this.changePercent > 2
            ? 'Uptrend'
            : this.changePercent < -2
            ? 'Downtrend'
            : 'Neutral';

        setTimeout(() => {

  this.isLoading = false;
  this.cdr.detectChanges();

}, 10);
      },

      error: (err: any) => {

        console.error(err);

        this.errorMessage =
          'Failed to load chart data';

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
  this.loadChart();

}changeRange(days: number) {

  this.selectedDays = days;
  setTimeout(() => {

          this.cdr.detectChanges();

        }, 10);

  this.loadChart();

}
}
