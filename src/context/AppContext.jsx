import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { useFetch } from '../hooks/useFetch';

const AppContext = createContext();

const API_BASE = 'http://localhost:5001';

export const AppProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [storeInfo, setStoreInfo] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Custom hook for CRUD api calls
  const { loading, error, request } = useFetch();

  // Load store info
  const fetchStoreInfo = useCallback(async () => {
    try {
      const data = await request(`${API_BASE}/store_info`);
      if (data && data.length > 0) {
        setStoreInfo(data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch store info:', err);
    }
  }, [request]);

  // Load all products
  const fetchProducts = useCallback(async () => {
    try {
      const data = await request(`${API_BASE}/products`);
      setProducts(data || []);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    }
  }, [request]);

  // Create a product (POST)
  const addProduct = useCallback(async (productData) => {
    try {
      const newProduct = await request(`${API_BASE}/products`, 'POST', productData);
      setProducts((prev) => [...prev, newProduct]);
      return newProduct;
    } catch (err) {
      console.error('Failed to add product:', err);
      throw err;
    }
  }, [request]);

  // Update a product (PATCH)
  const updateProduct = useCallback(async (id, updateData) => {
    try {
      const updatedProduct = await request(`${API_BASE}/products/${id}`, 'PATCH', updateData);
      setProducts((prev) =>
        prev.map((prod) => (prod.id === id ? updatedProduct : prod))
      );
      return updatedProduct;
    } catch (err) {
      console.error('Failed to update product:', err);
      throw err;
    }
  }, [request]);

  // Delete a product (DELETE)
  const deleteProduct = useCallback(async (id) => {
    try {
      await request(`${API_BASE}/products/${id}`, 'DELETE');
      setProducts((prev) => prev.filter((prod) => prod.id !== id));
    } catch (err) {
      console.error('Failed to delete product:', err);
      throw err;
    }
  }, [request]);

  // Load initial data
  useEffect(() => {
    fetchStoreInfo();
    fetchProducts();
  }, [fetchStoreInfo, fetchProducts]);

  // AI Chatbot State and logic
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('coffee_chatbot_messages');
    return saved ? JSON.parse(saved) : [
      {
        role: 'assistant',
        content: "Hello! I am your Coffee R Us AI Assistant. How can I help you manage your store catalog or answer questions today?"
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('coffee_chatbot_messages', JSON.stringify(messages));
  }, [messages]);

  const addMessage = useCallback((role, content) => {
    setMessages((prev) => [...prev, { role, content }]);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([
      {
        role: 'assistant',
        content: "Hello! I am your Coffee R Us AI Assistant. How can I help you manage your store catalog or answer questions today?"
      }
    ]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        products,
        storeInfo,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        loading,
        error,
        fetchProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        messages,
        addMessage,
        clearMessages
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
