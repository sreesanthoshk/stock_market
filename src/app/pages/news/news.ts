import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef
} from '@angular/core';

import { Sidebar } from '../../layout/sidebar/sidebar.component';
import { Navbar } from '../../layout/navbar/navbar.component';

import { FinnhubService }
from '../../core/services/finnhub.service';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [
    CommonModule,
    Sidebar,
  ],
  templateUrl: './news.html',
  styleUrl: './news.scss'
})
export class NewsComponent
implements OnInit {

  news: any[] = [];

  isLoading = false;

  errorMessage = '';

  constructor(
    private finnhub: FinnhubService,
    private cdr: ChangeDetectorRef
  ) {}

 ngOnInit() {


  this.loadNews();

}

 loadNews() {

  const start = Date.now();

  this.isLoading = true;

  this.finnhub
    .getMarketNews()
    .subscribe({

      next: (response: any) => {

        console.log(
          'API Time:',
          Date.now() - start,
          'ms'
        );

        this.news = response
          .filter((item:any) =>
            item.image
          )
          .slice(0, 12);

        this.isLoading = false;

        this.cdr.detectChanges();

      }

    });

}
}