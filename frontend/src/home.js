import React, { useState, useEffect } from "react";
import axios from "axios";
import Login from "./Login";
import Register from "./Register";

const API = "http://127.0.0.1:8000";

function App() {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [showCart, setShowCart] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);

  const [isEditing, setIsEditing] = useState(false);

  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    image_url: "",
    category: "",
    stock: "",
  });

  // ================= FETCH USER =================
  useEffect(() => {
    if (!token) return;

    axios.get(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => setUser(res.data))
      .catch(() => {
        localStorage.removeItem("token");
        setToken("");
      });
  }, [token]);

  // ================= FETCH PRODUCTS =================
  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API}/products/`);
      setProducts(res.data);
    } catch (error) {
      alert("Failed to fetch products");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ================= FETCH CART =================
  const fetchCart = async () => {
    try {
      const res = await axios.get(`${API}/cart/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCartItems(res.data);
      setShowCart(true);
      setShowOrders(false);
      setShowAddProduct(false);
    } catch (error) {
      alert("Failed to load cart");
    }
  };

  // ================= FETCH ORDERS =================
  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API}/orders/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data);
      setShowOrders(true);
      setShowCart(false);
      setShowAddProduct(false);
    } catch (error) {
      alert("Failed to load orders");
    }
  };

  // ================= ADD TO CART =================
  const addToCart = async (productId) => {
    try {
      await axios.post(
        `${API}/cart/`,
        { product_id: productId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Added to cart 🛒");
    } catch (error) {
      alert(error.response?.data?.detail || "Error adding to cart");
    }
  };

  // ================= ADD PRODUCT =================
  const addProduct = async () => {
    if (!newProduct.name || !newProduct.price || !newProduct.stock) {
      alert("Fill required fields");
      return;
    }

    try {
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

      setNewProduct({
        name: "",
        description: "",
        price: "",
        image_url: "",
        category: "",
        stock: "",
      });

      setShowAddProduct(false);
      fetchProducts();

    } catch (error) {
      alert(error.response?.data?.detail || "Error adding product");
    }
  };

  // ================= DELETE PRODUCT =================
  const deleteProduct = async (productId) => {
    try {
      await axios.delete(`${API}/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchProducts();
    } catch {
      alert("Delete failed");
    }
  };

  // ================= LOGIN / REGISTER =================
  if (!token) {
    return showRegister ? (
      <Register goToLogin={() => setShowRegister(false)} />
    ) : (
      <Login setToken={setToken} goToRegister={() => setShowRegister(true)} />
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>BlushBasket 🛍️</h1>

      <button onClick={() => {
        localStorage.removeItem("token");
        setToken("");
      }}>
        Logout
      </button>

      <button onClick={() => {
        setShowCart(false);
        setShowOrders(false);
        setShowAddProduct(false);
      }}>
        Products
      </button>

      <button onClick={fetchCart}>Cart</button>
      <button onClick={fetchOrders}>Orders</button>

      {user?.role === "admin" && (
        <button onClick={() => {
          setShowAddProduct(true);
          setShowCart(false);
          setShowOrders(false);
        }}>
          Add Product
        </button>
      )}

      <hr />

      {/* PRODUCTS */}
      {!showCart && !showOrders && !showAddProduct && (
        <div>
          <h2>Products</h2>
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

              {user?.role === "admin" ? (
                <>
                  <button onClick={() => deleteProduct(product.id)}>
                    Delete
                  </button>
                </>
              ) : (
                <button onClick={() => addToCart(product.id)}>
                  Add to Cart
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ADD PRODUCT */}
      {showAddProduct && (
        <div>
          <h2>Add Product</h2>

          <input
            placeholder="Name"
            value={newProduct.name}
            onChange={(e) =>
              setNewProduct({ ...newProduct, name: e.target.value })}
          /><br /><br />

          <input
            placeholder="Description"
            value={newProduct.description}
            onChange={(e) =>
              setNewProduct({ ...newProduct, description: e.target.value })}
          /><br /><br />

          <input
            type="number"
            placeholder="Price"
            value={newProduct.price}
            onChange={(e) =>
              setNewProduct({ ...newProduct, price: e.target.value })}
          /><br /><br />

          <input
            placeholder="Image URL"
            value={newProduct.image_url}
            onChange={(e) =>
              setNewProduct({ ...newProduct, image_url: e.target.value })}
          /><br /><br />

          <input
            placeholder="Category"
            value={newProduct.category}
            onChange={(e) =>
              setNewProduct({ ...newProduct, category: e.target.value })}
          /><br /><br />

          <input
            type="number"
            placeholder="Stock"
            value={newProduct.stock}
            onChange={(e) =>
              setNewProduct({ ...newProduct, stock: e.target.value })}
          /><br /><br />

          <button onClick={addProduct}>Add Product</button>
        </div>
      )}
    </div>
  );
}

export default App;