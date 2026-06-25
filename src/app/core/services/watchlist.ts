import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class WatchlistService {

  private storageKey =
    'watchlist';

  getWatchlist() {

    return JSON.parse(
      localStorage.getItem(
        this.storageKey
      ) || '[]'
    );

  }

  addStock(stock: any) {

  const watchlist =
    this.getWatchlist();

  const exists =
    watchlist.some(
      (item: any) =>
        item.symbol === stock.symbol
    );

  if (exists) {

    alert(
      `${stock.symbol} already in watchlist`
    );

    return;

  }

  watchlist.push(stock);

  localStorage.setItem(
    this.storageKey,
    JSON.stringify(watchlist)
  );

}
  removeStock(symbol: string) {

    const updated =
      this.getWatchlist().filter(
        (stock: any) =>
          stock.symbol !== symbol
      );

    localStorage.setItem(
      this.storageKey,
      JSON.stringify(updated)
    );

  }

}