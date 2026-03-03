from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# ================= USER =================

class UserBase(BaseModel):
    name: str
    email: str


class UserCreate(UserBase):
    password: str


class UserResponse(UserBase):
    id: int
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


# ================= PRODUCT =================

class ProductBase(BaseModel):
    name: str
    description: str
    price: float
    stock: int
    image_url: Optional[str] = None
    category: Optional[str] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[int] = None
    image_url: Optional[str] = None
    category: Optional[str] = None


class ProductResponse(ProductBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ================= CART =================

class CartCreate(BaseModel):
    product_id: int
    quantity: int


class CartResponse(BaseModel):
    id: int
    quantity: int
    product_id: int

    class Config:
        from_attributes = True


# ================= ORDER =================

class OrderItemResponse(BaseModel):
    product_id: int
    quantity: int
    price: float

    class Config:
        from_attributes = True


class OrderResponse(BaseModel):
    id: int
    total_amount: float
    status: str
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True
        from pydantic import BaseModel
from typing import List
from datetime import datetime


# ================= ORDER ITEM =================
class OrderItemResponse(BaseModel):
    product_id: int
    quantity: int
    price: float

    class Config:
        orm_mode = True


# ================= ORDER RESPONSE =================
class OrderResponse(BaseModel):
    id: int
    total_amount: float
    status: str
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        orm_mode = True


# ================= ORDER STATUS UPDATE =================
class OrderStatusUpdate(BaseModel):
    status: str