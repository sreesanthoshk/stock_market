from pydantic import BaseModel

class BuyStock(BaseModel):

    symbol: str

    quantity: int

    buy_price: float