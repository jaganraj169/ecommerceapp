from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
import models

from routes.auth_routes import router as auth_router
from routes.product_routes import router as product_router
from routes.cart_routes import router as cart_router
from routes.order_routes import router as order_router

# ================= CREATE APP =================
app = FastAPI(
    title="Ecommerce API",
    version="1.0.0",
    description="Simple Ecommerce Backend built with FastAPI 🚀"
)

# ================= CORS =================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= DB =================
Base.metadata.create_all(bind=engine)

# ================= ROUTES =================
app.include_router(auth_router)
app.include_router(product_router)
app.include_router(cart_router)
app.include_router(order_router)

# ================= ROOT =================
@app.get("/")
def root():
    return {"message": "Ecommerce API Running 🚀"}
