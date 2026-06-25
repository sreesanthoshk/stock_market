import { Component, OnInit }
from '@angular/core';
import { Sidebar } from '../../layout/sidebar/sidebar.component';
import { Navbar } from '../../layout/navbar/navbar.component';
import { CommonModule }
from '@angular/common';

import { WatchlistService }
from '../../core/services/watchlist';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [CommonModule,Sidebar],
  templateUrl: './watchlist.html',
  styleUrl: './watchlist.scss'
})
export class Watchlist
implements OnInit {

  stocks: any[] = [];

  constructor(
    private watchlistService:
    WatchlistService
  ) {}

  ngOnInit() {

  this.stocks =
    this.watchlistService.getWatchlist();

  console.log(
    'Watchlist:',
    this.stocks
  );

}
removeStock(symbol: string) {

  this.watchlistService.removeStock(symbol);

  this.stocks =
    this.watchlistService.getWatchlist();

}
}