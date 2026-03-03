import React, { useState, useEffect } from "react";
import axios from "axios";
import Login from "./Login";
import Register from "./Register";

const API = "http://127.0.0.1:8000";

function App() {
  const [page, setPage] = useState("home");
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    image_url: "",
    category: "",
    stock: "",
  });




  // ================= FETCH ORDERS =================
const fetchOrders = async () => {
  try {
    const res = await axios.get(`${API}/orders/`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setOrders(res.data);
  } catch (error) {
    console.error("Failed to fetch orders");
  }
};

useEffect(() => {
  if (page === "orders") {
    fetchOrders();
  }
}, [page]);


// ================= UPDATE ORDER STATUS =================
const updateOrderStatus = async (orderId, status) => {
  try {
    await axios.put(
      `${API}/orders/${orderId}`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert(`Order ${status}`);
    fetchOrders(); // refresh the orders list
  } catch (error) {
    console.error("Failed to update order", error);
  }
};


const approveOrder = async (id) => {
  await axios.put(`${API}/orders/${id}`, { status: "Approved" }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  fetchOrders();
};

const rejectOrder = async (id) => {
  await axios.put(`${API}/orders/${id}`, { status: "Rejected" }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  fetchOrders();
};

  // ================= FETCH USER =================
  useEffect(() => {
    if (!token) return;

    axios.get(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => {
        setUser(res.data);
        setPage("products");
      })
      .catch(() => {
        setToken("");
        setPage("home");
      });
  }, [token]);

  // ================= FETCH PRODUCTS =================
  const fetchProducts = async () => {
    const res = await axios.get(`${API}/products/`);
    setProducts(res.data);
  };

  useEffect(() => {
    if (page === "products") {
      fetchProducts();
    }
  }, [page]);









  // ================= FETCH CART =================
  const fetchCart = async () => {
    try {
      const res = await axios.get(`${API}/cart/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCartItems(res.data);
    } catch (error) {
      console.error("Cart fetch failed");
    }
  };

  useEffect(() => {
    if (page === "cart") {
      fetchCart();
      fetchProducts();
    }
  }, [page]);

  // ================= ADD TO CART =================
  const addToCart = async (id) => {
    await axios.post(
      `${API}/cart/`,
      { product_id: id, quantity: 1 },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert("Added to cart 🛒");
  };

  // ================= UPDATE CART QUANTITY =================
  const updateQuantity = async (id, quantity) => {
  try {
    await axios.put(
      `${API}/cart/${id}?quantity=${quantity}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    fetchCart();
  } catch (error) {
    console.log("Update failed:", error.response?.data);
  }
};

  // ================= REMOVE ITEM =================
  const removeItem = async (id) => {
    await axios.delete(`${API}/cart/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchCart();
  };

  // ================= PLACE ORDER =================
  const placeOrder = async () => {
  try {
    await axios.post(
      `${API}/orders`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    fetchCart();        // clear cart
    fetchOrders();      // 👈 VERY IMPORTANT
    setPage("orders");  // go to orders page
  } catch (error) {
    console.log(error);
  }
};

  // ================= ADD PRODUCT =================
  const addProduct = async () => {
    await axios.post(
      `${API}/products/`,
      {
        ...newProduct,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock),
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert("Product Added ✅");
    setPage("products");
    fetchProducts();
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setPage("home");
  };

  // ================= HOME PAGE =================
  if (page === "home") {
    return (
      <div style={{ textAlign: "center", marginTop: 100 }}>
        <h1>Welcome to BlushBasket 🛍️</h1>
        <button onClick={() => setPage("login")}>Login</button>
        <br /><br />
        <button onClick={() => setPage("register")}>Register</button>
      </div>
    );
  }

  // ================= LOGIN PAGE =================
  if (page === "login") {
    return (
      <Login
        setToken={setToken}
        goToRegister={() => setPage("register")}
      />
    );
  }

  // ================= REGISTER PAGE =================
  if (page === "register") {
    return (
      <Register goToLogin={() => setPage("login")} />
    );
  }

  // ================= PRODUCTS PAGE =================
  if (page === "products") {
    return (
      <div style={{ padding: 20 }}>
        <h1>BlushBasket 🛍️</h1>

        <button onClick={() => setPage("cart")}>View Cart 🛒</button>
        <button onClick={() => setPage("orders")}>Orders 📦</button>
        <button onClick={logout}>Logout 🚪</button>

        {user?.role === "admin" && (
          <>
            <br /><br />
            <button onClick={() => setPage("addProduct")}>
              Add Product
            </button>
          </>
        )}

        <hr />

        {products.map(product => (
          <div key={product.id} style={{
            border: "1px solid #ccc",
            padding: 10,
            marginBottom: 10
          }}>
            <h4>{product.name}</h4>

            {product.image_url && (
              <img
                src={product.image_url}
                alt={product.name}
                width="200"
              />
            )}

            <p>{product.description}</p>
            <p>₹ {product.price}</p>

            {user?.role !== "admin" && (
              <button onClick={() => addToCart(product.id)}>
                Add to Cart
              </button>
            )}
          </div>
        ))}
      </div>
    );
  }

  // ================= ADD PRODUCT PAGE =================
  if (page === "addProduct") {
    return (
      <div style={{ padding: 20 }}>
        <h2>Add Product</h2>
        <input placeholder="Name"
          onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
        <br /><br />
        <input placeholder="Description"
          onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
        <br /><br />
        <input type="number" placeholder="Price"
          onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
        <br /><br />
        <input placeholder="Image URL"
          onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })} />
        <br /><br />
        <input type="number" placeholder="Stock"
          onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} />
        <br /><br />
        <button onClick={addProduct}>Save</button>
        <br /><br />
        <button onClick={() => setPage("products")}>Back</button>
      </div>
    );
  }

  // ================= CART PAGE =================
  if (page === "cart") {
    return (
      <div style={{ padding: 20 }}>
        <h2>Your Cart 🛒</h2>
        <button onClick={() => setPage("products")}>Back</button>
        <hr />

        {cartItems.length === 0 ? (
          <p>Cart is empty</p>
        ) : (
          <>
            {cartItems.map((item) => {
  const product = products.find(
    (p) => p.id === item.product_id
  );

  return (
    <div
      key={item.id}
      style={{
        border: "1px solid #ccc",
        padding: 10,
        marginBottom: 10,
      }}
    >
      <h4>{product?.name || "Product"}</h4>

      {product?.image_url && (
        <img
          src={product.image_url}
          alt={product.name}
          width="120"
        />
      )}

      <p>₹ {product?.price || 0}</p>

      <button
        onClick={() =>
          updateQuantity(item.id, item.quantity - 1,item.product_id)
        }
      >
        -
      </button>

      <span style={{ margin: "0 10px" }}>
        {item.quantity}
      </span>

      <button
        onClick={() =>
          updateQuantity(item.id, item.quantity + 1,item.product_id)
        }
      >
        +
      </button>

      <br /><br />

      <button onClick={() => removeItem(item.id)}>
        Remove
      </button>
    </div>
  );
})}

            <button onClick={placeOrder}>
              Place Order 🛍️
            </button>
          </>
        )}
      </div>
    );
  }

// ================= ORDERS PAGE =================
if (page === "orders") {
  return (
    <div style={{ padding: 20 }}>
      <h2>Your Orders 📦</h2>
      <button onClick={() => setPage("products")}>Back</button>
      <hr />

      {orders.length === 0 ? (
        <p>No orders found</p>
      ) : (
        orders.map(order => (
          <div key={order.id} style={{ border: "1px solid #ccc", padding: 10, marginBottom: 10 }}>
            <p><strong>Order ID:</strong> {order.id}</p>
            <p><strong>Total:</strong> ₹ {order.total}</p>
            <p><strong>Status:</strong> {order.status}</p>

            {order.items.map(item => (
              <p key={item.product_id}>
                {item.product_name} × {item.quantity} — ₹ {item.quantity * item.price}
              </p>
            ))}

            {user?.role === "admin" && order.status === "Pending" && (
              <>
                <button onClick={() => approveOrder(order.id)}>Approve ✅</button>
                <button onClick={() => rejectOrder(order.id)}>Reject ❌</button>
              </>
            )}
          </div>
        ))
      )}
    </div>
  );
}
  return null;
}

export default App;