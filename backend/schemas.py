from pydantic import BaseModel


# ---------- Request Models ----------

class BuyStock(BaseModel):
    symbol: str
    quantity: int
    buy_price: float


# ---------- Response Models ----------

class HomeResponse(BaseModel):
    message: str


class BuyStockResponse(BaseModel):
    message: str
    data: BuyStock


class HoldingResponse(BaseModel):
    id: int
    symbol: str
    quantity: int
    buy_price: float

    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    message: str