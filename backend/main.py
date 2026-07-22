from typing import List

from fastapi import FastAPI
from fastapi import HTTPException
from fastapi import status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import SessionLocal
from database import engine

import models
import schemas

app = FastAPI(
    title="Stock Portfolio API",
    version="1.0.0",
    description="Stock Portfolio Management using FastAPI"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

models.Base.metadata.create_all(bind=engine)


# ---------------- HOME ----------------

@app.get(
    "/",
    response_model=schemas.HomeResponse,
    tags=["Home"],
    status_code=status.HTTP_200_OK
)
def home():

    return {
        "message": "Stock Portfolio API Running"
    }


# ---------------- BUY STOCK ----------------

@app.post(
    "/buy",
    response_model=schemas.BuyStockResponse,
    tags=["Portfolio"],
    status_code=status.HTTP_201_CREATED
)
def buy_stock(stock: schemas.BuyStock):

    db: Session = SessionLocal()

    try:

        existing = db.query(models.Holding).filter(
            models.Holding.symbol == stock.symbol
        ).first()

        if existing:

            existing.buy_price = (

                (existing.buy_price * existing.quantity)

                +

                (stock.buy_price * stock.quantity)

            ) / (

                existing.quantity + stock.quantity

            )

            existing.quantity += stock.quantity

        else:

            new_stock = models.Holding(

                symbol=stock.symbol,

                quantity=stock.quantity,

                buy_price=stock.buy_price

            )

            db.add(new_stock)

        db.commit()

        return {

            "message": "Stock Purchased",

            "data": stock

        }

    finally:

        db.close()


# ---------------- PORTFOLIO ----------------

@app.get(
    "/portfolio",
    response_model=List[schemas.HoldingResponse],
    tags=["Portfolio"],
    status_code=status.HTTP_200_OK
)
def get_portfolio():

    db: Session = SessionLocal()

    try:

        holdings = db.query(models.Holding).all()

        return holdings

    finally:

        db.close()


# ---------------- SELL STOCK ----------------

@app.put(
    "/sell",
    response_model=schemas.MessageResponse,
    tags=["Portfolio"],
    status_code=status.HTTP_200_OK
)
def sell_stock(stock: schemas.BuyStock):

    db: Session = SessionLocal()

    try:

        holding = db.query(models.Holding).filter(
            models.Holding.symbol == stock.symbol
        ).first()

        if not holding:

            raise HTTPException(

                status_code=404,

                detail="Stock not found"

            )

        if stock.quantity > holding.quantity:

            raise HTTPException(

                status_code=400,

                detail="Insufficient quantity"

            )

        holding.quantity -= stock.quantity

        if holding.quantity == 0:

            db.delete(holding)

        db.commit()

        return {

            "message": "Stock Sold"

        }

    finally:

        db.close()