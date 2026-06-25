from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import SessionLocal
from database import engine

import models
import schemas

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

models.Base.metadata.create_all(
    bind=engine
)

@app.get("/")
def home():

    return {
        "message":
        "Stock Portfolio API Running"
    }
@app.post("/buy")
def buy_stock(
    stock: schemas.BuyStock
):
    db: Session = SessionLocal()

    existing = db.query(models.Holding).filter(
        models.Holding.symbol == stock.symbol
    ).first()

    if existing:
        existing.buy_price = (
            (existing.buy_price * existing.quantity)
            + (stock.buy_price * stock.quantity)
        ) / (existing.quantity + stock.quantity)
        existing.quantity += stock.quantity
    else:
        existing = models.Holding(
            symbol=stock.symbol,
            quantity=stock.quantity,
            buy_price=stock.buy_price
        )
        db.add(existing)

    db.commit()
    db.refresh(existing)
    db.close()

    return {"message": "Stock Purchased", "data": stock}
@app.get("/portfolio")
def get_portfolio():

    db: Session = SessionLocal()

    holdings = db.query(
        models.Holding
    ).all()

    db.close()

    return [
    {
        "id": h.id,
        "symbol": h.symbol,
        "quantity": h.quantity,
        "buy_price": h.buy_price
    }
    for h in holdings
]
@app.put("/sell")
def sell_stock(stock: schemas.BuyStock):

    db = SessionLocal()

    holding = db.query(
        models.Holding
    ).filter(
        models.Holding.symbol == stock.symbol
    ).first()

    if not holding:

        db.close()

        return {
            "message":
            "Stock not found"
        }

    holding.quantity -= stock.quantity

    if holding.quantity <= 0:

        db.delete(holding)

    db.commit()

    db.close()

    return {

        "message":
        "Stock Sold"

    }