
import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { uploadImage } from '../utils/cloudinary';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [newProduct, setNewProduct] = useState({
    title: '',
    price: 0,
    category: 'burgers',
    stock: 0,
    image: '',
    description: ''
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      const querySnapshot = await getDocs(collection(db, 'products'));
      setProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchProducts();
  }, []);

  // Handle image upload
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const result = await uploadImage(file);
      setNewProduct(prev => ({ ...prev, image: result.url }));
    }
  };

  // Handle delete product
  const handleDelete = async (productId) => {
    await deleteDoc(doc(db, 'products', productId));
    setProducts(products.filter(product => product.id !== productId));
  };

  // Handle edit button click
  const handleEdit = (product) => {
    setEditingProduct(product);
    setNewProduct({
      title: product.title,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: product.image,
      description: product.description
    });
    setShowAddForm(true);
  };

  // Handle form submit for both add/edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        // Update existing product
        await updateDoc(doc(db, 'products', editingProduct.id), newProduct);
        setEditingProduct(null);
      } else {
        // Add new product
        await addDoc(collection(db, 'products'), newProduct);
      }
      setNewProduct({ title: '', price: 0, category: 'burgers', stock: 0, image: '', description: '' });
      setShowAddForm(false);
      // Refresh product list
      const querySnapshot = await getDocs(collection(db, 'products'));
      setProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div className="admin-products">
      <h2>Product Management</h2>
      <button onClick={() => setShowAddForm(!showAddForm)}>
        {showAddForm ? 'Cancel' : 'Add New Product'}
      </button>

      {showAddForm && (
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Product Name"
            value={newProduct.title}
            onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Price"
            value={newProduct.price}
            onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
            required
          />
          <select
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
          >
            <option value="burgers">Burgers</option>
            <option value="pizzas">Pizzas</option>
            <option value="drinks">Drinks</option>
          </select>
          <input
            type="number"
            placeholder="Stock"
            value={newProduct.stock}
            onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
          />
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
          />
          {newProduct.image && <img src={newProduct.image} alt="Preview" style={{ maxWidth: '200px' }} />}
          <textarea
            placeholder="Description"
            value={newProduct.description}
            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
          />
          <button type="submit">
            {editingProduct ? 'Update Product' : 'Add Product'}
          </button>
        </form>
      )}

      <div className="product-list">
        {products.map(product => (
          <div key={product.id} className="product-card">
            <img src={product.image} alt={product.title} />
            <h3>{product.title}</h3>
            <p>${product.price}</p>
            <p>Stock: {product.stock}</p>
            <div className="product-actions">
              <button onClick={() => handleEdit(product)}>Редактировать</button>
              <button onClick={() => handleDelete(product.id)}>Удалить</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

//..........................................
//........................................



//previos product page with manually added dummy products 

// import React, { useContext } from 'react';
// import { useParams } from 'react-router-dom';
// import { CartContext } from '../context/CartContext';

// const DUMMY_PRODUCTS = [
//   // Запеченные роллы (4 items)
//   { id: 1, category: 'zapechennye', title: 'Ролл Калифорния', price: 300, weight: 300, image: 'https://via.placeholder.com/300x200?text=Запеченный+ролл+1',  description: 'Вкусный запеченный ролл.'},
//   { id: 7, category: 'zapechennye', title: 'Ролл Калифорния 2', price: 320, weight: 320, image: 'https://via.placeholder.com/300x200?text=Запеченный+ролл+2',  description: 'Вкусный запеченный ролл.'},
//   { id: 8, category: 'zapechennye', title: 'Ролл Калифорния 3', price: 340, weight: 340, image: 'https://via.placeholder.com/300x200?text=Запеченный+ролл+3',  description: 'Вкусный запеченный ролл.' },
//   { id: 9, category: 'zapechennye', title: 'Ролл Калифорния 4', price: 360, weight: 360, image: 'https://via.placeholder.com/300x200?text=Запеченный+ролл+4',  description: 'Вкусный запеченный ролл.' },

//   // Кранч роллы (4 items)
//   { id: 2, category: 'kranch', title: 'Кранч Ролл', price: 350, weight: 320, image: 'https://via.placeholder.com/300x200?text=Кранч+ролл+1' , description: 'Хрустящий кранч ролл.'},
//   { id: 10, category: 'kranch', title: 'Кранч Ролл 2', price: 370, weight: 340, image: 'https://via.placeholder.com/300x200?text=Кранч+ролл+2' , description: 'Хрустящий кранч ролл.' },
//   { id: 11, category: 'kranch', title: 'Кранч Ролл 3', price: 390, weight: 360, image: 'https://via.placeholder.com/300x200?text=Кранч+ролл+3' , description: 'Хрустящий кранч ролл.'},
//   { id: 12, category: 'kranch', title: 'Кранч Ролл 4', price: 410, weight: 380, image: 'https://via.placeholder.com/300x200?text=Кранч+ролл+4' , description: 'Хрустящий кранч ролл.'},

//   // Классические роллы (4 items)
//   { id: 3, category: 'classic', title: 'Классический Ролл', price: 250, weight: 200, image: 'https://via.placeholder.com/300x200?text=Классический+ролл+1', description: 'Самый классический ролл.'},
//   { id: 13, category: 'classic', title: 'Классический Ролл 2', price: 270, weight: 220, image: 'https://via.placeholder.com/300x200?text=Классический+ролл+2' , description: 'Самый классический ролл.' },
//   { id: 14, category: 'classic', title: 'Классический Ролл 3', price: 290, weight: 240, image: 'https://via.placeholder.com/300x200?text=Классический+ролл+3', description: 'Самый классический ролл.' },
//   { id: 15, category: 'classic', title: 'Классический Ролл 4', price: 310, weight: 260, image: 'https://via.placeholder.com/300x200?text=Классический+ролл+4' , description: 'Самый классический ролл.' },

//   // Оригинальные роллы (4 items)
//   { id: 4, category: 'original', title: 'Оригинальный Ролл', price: 400, weight: 350, image: 'https://via.placeholder.com/300x200?text=Оригинальный+ролл+1', description: 'Уникальный вкус и рецепт.'  },
//   { id: 16, category: 'original', title: 'Оригинальный Ролл 2', price: 420, weight: 370, image: 'https://via.placeholder.com/300x200?text=Оригинальный+ролл+2', description: 'Уникальный вкус и рецепт.'  },
//   { id: 17, category: 'original', title: 'Оригинальный Ролл 3', price: 440, weight: 390, image: 'https://via.placeholder.com/300x200?text=Оригинальный+ролл+3', description: 'Уникальный вкус и рецепт.'  },
//   { id: 18, category: 'original', title: 'Оригинальный Ролл 4', price: 460, weight: 410, image: 'https://via.placeholder.com/300x200?text=Оригинальный+ролл+4', description: 'Уникальный вкус и рецепт.'  },

//   // Гунканы (4 items)
//   { id: 5, category: 'gunkany', title: 'Гункан с Лососем', price: 200, weight: 100, image: 'https://via.placeholder.com/300x200?text=Гункан+1' , description: 'Гункан с сочным лососем.'  },
//   { id: 19, category: 'gunkany', title: 'Гункан с Тунцом', price: 220, weight: 120, image: 'https://via.placeholder.com/300x200?text=Гункан+2' , description: 'Гункан с сочным лососем.'  },
//   { id: 20, category: 'gunkany', title: 'Гункан с Угрем', price: 240, weight: 140, image: 'https://via.placeholder.com/300x200?text=Гункан+3', description: 'Гункан с сочным лососем.'  },
//   { id: 21, category: 'gunkany', title: 'Гункан с Креветкой', price: 260, weight: 160, image: 'https://via.placeholder.com/300x200?text=Гункан+4', description: 'Гункан с сочным лососем.'  },

//   // Суши (4 items)
//   { id: 6, category: 'sushi', title: 'Нигири Суши', price: 150, weight: 80, image: 'https://53a7276f-d68f-462e-a2bf-df223e005be4.selstorage.ru/uploads/media/photo/4715842/378934a1517ea5811f2d908327d9b24b.webp',  description: 'Классические нигири суши.' },
//   { id: 22, category: 'sushi', title: 'Нигири Суши 2', price: 170, weight: 90, image: 'https://53a7276f-d68f-462e-a2bf-df223e005be4.selstorage.ru/uploads/media/photo/4715843/f7225bbf7766b9812f97059eca117045.webp',  description: 'Классические нигири суши.'  },
//   { id: 23, category: 'sushi', title: 'Нигири Суши 3', price: 190, weight: 100, image: 'https://53a7276f-d68f-462e-a2bf-df223e005be4.selstorage.ru/uploads/media/photo/4715846/7c805a3cec517c93aef28b45ba17072a.webp', description: 'Классические нигири суши.'  },
//   { id: 24, category: 'sushi', title: 'Нигири Суши 4', price: 210, weight: 110, image: 'https://53a7276f-d68f-462e-a2bf-df223e005be4.selstorage.ru/uploads/media/photo/4715850/754508cd3f8f80105da7072dbefe59fa.webp', description: 'Классические нигири суши.' },
// ];

// function Product() {
//   const { productId } = useParams();
//   const { addToCart } = useContext(CartContext);

//   const product = DUMMY_PRODUCTS.find((p) => p.id.toString() === productId);

//   if (!product) {
//     return <div className="container" style={{ padding: '2rem' }}>Товар не найден</div>;
//   }

//   return (
//     <div className="container single-product-container">
//       <div className="single-product-image">
//         <img src={product.image} alt={product.title} />
//       </div>
//       <div className="single-product-details">
//         <h2>{product.title}</h2>
//         <p>{product.description}</p>
//         <p className="single-product-price">Цена: {product.price} ₽</p>
//         <p className="single-product-weight">Вес: {product.weight} г</p>
//         <button onClick={() => addToCart(product, 1)}>Купить</button>
//       </div>
//     </div>
//   );
// }

// export default Product;
