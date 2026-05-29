import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { uploadImage } from '../../utils/cloudinary';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]); // State for categories
    const [newProduct, setNewProduct] = useState({
        title: '',
        price: 0,
        weight: 0, // Added weight field
        category: 'uncategorized', // Default category
        stock: 0,
        image: '',
        description: '',
        isFeatured: false // NEW: Add isFeatured field, default to false
    });
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    // Fetch products and categories
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch products
                const productsSnapshot = await getDocs(collection(db, 'products'));
                setProducts(productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));

                // Fetch categories
                const categoriesSnapshot = await getDocs(collection(db, 'categories'));
                const cats = categoriesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setCategories(cats);
            } catch (error) {
                console.error("Error fetching data:", error);
                // Optionally set an error state for the UI
            }
        };

        fetchData();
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
        if (window.confirm("Вы уверены, что хотите удалить этот продукт?")) { // Russian translation
            try {
                await deleteDoc(doc(db, 'products', productId));
                setProducts(products.filter(product => product.id !== productId));
                alert('Продукт успешно удален!'); // Russian translation
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Не удалось удалить продукт: ' + error.message); // Russian translation
            }
        }
    };

    // Handle edit button click
    const handleEdit = (product) => {
        setEditingProduct(product);
        setNewProduct({
            title: product.title,
            price: product.price,
            weight: product.weight || 0, // Ensure weight defaults if not present
            category: product.category,
            stock: product.stock,
            image: product.image,
            description: product.description,
            isFeatured: product.isFeatured || false // NEW: Populate isFeatured for editing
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
            // Reset form fields to initial empty/default values
            setNewProduct({
                title: '',
                price: 0,
                weight: 0,
                category: categories.length > 0 ? categories[0].slug : 'uncategorized', // Set default to first category or 'uncategorized'
                stock: 0,
                image: '',
                description: '',
                isFeatured: false
            });
            setShowAddForm(false);
            // Refresh product list
            const querySnapshot = await getDocs(collection(db, 'products'));
            setProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            alert(editingProduct ? 'Продукт успешно обновлен!' : 'Продукт успешно добавлен!'); // Russian translation
        } catch (error) {
            console.error('Error adding/updating product:', error);
            alert('Не удалось сохранить продукт: ' + error.message); // Russian translation
        }
    };

    return (
        <div className="admin-products">
            <h2>Product Management</h2>
            <button onClick={() => setShowAddForm(!showAddForm)}>
                {showAddForm ? 'Cancel' : 'Add New Product'}
            </button>

            {showAddForm && (
                <form onSubmit={handleSubmit} className="product-form"> {/* Added className for potential styling */}
                    <div className="adminProductField">
                        <label htmlFor="productName">Название продукта</label>
                        <input
                            type="text"
                            id='productName'
                            placeholder="Название продукта"
                            value={newProduct.title}
                            onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                            required
                        />
                    </div>
                    <div className="adminProductField">
                        <label htmlFor="productPrice">Цена</label>
                        <input
                            type="number"
                            id='productPrice'
                            placeholder="Цена"
                            value={newProduct.price}
                            onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                            required
                        />
                    </div>
                    <div className="adminProductField">
                        <label htmlFor="productWeight">Вес (г)</label> {/* Added (г) for grams */}
                        <input
                            type="number"
                            id='productWeight'
                            placeholder="Вес"
                            value={newProduct.weight}
                            onChange={(e) => setNewProduct({ ...newProduct, weight: Number(e.target.value) })}
                            required
                        />
                    </div>
                    <div className="adminProductField">
                        <label htmlFor="productCategory">Категория</label>
                        <select
                            id='productCategory'
                            value={newProduct.category}
                            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                        >
                            {/* Ensure 'uncategorized' is available if no categories are fetched */}
                            {categories.length === 0 && <option value="uncategorized">Uncategorized</option>}
                            {categories.map(category => (
                                <option key={category.id} value={category.slug}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="adminProductField">
                        <label htmlFor="productQty">Количество на складе</label> {/* Russian translation */}
                        <input
                            type="number"
                            id='productQty'
                            placeholder="На складе"
                            value={newProduct.stock}
                            onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                        />
                    </div>
                    <div className="adminProductField">
                        <label htmlFor="productDesc">Описание продукта</label>
                        <textarea
                            id='productDesc'
                            placeholder="Описание"
                            value={newProduct.description}
                            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                        />
                    </div>
                    <div className="adminProductField checkbox-field"> {/* Added class for checkbox styling */}
                        <label htmlFor="isFeatured">Показывать на главной странице:</label> {/* Russian translation */}
                        <input
                            type="checkbox"
                            id="isFeatured"
                            checked={newProduct.isFeatured}
                            onChange={(e) => setNewProduct({ ...newProduct, isFeatured: e.target.checked })}
                        />
                    </div>
                    <div className="adminProductField">
                        <label htmlFor="productImage">Изображение продукта</label> {/* Russian translation */}
                        <input
                            type="file"
                            id="productImage"
                            accept="image/*"
                            onChange={handleImageUpload}
                        />
                        {newProduct.image && <img src={newProduct.image} alt="Предварительный просмотр" style={{ maxWidth: '200px', margin: '10px 0' }} />}
                    </div>

                    <button type="submit">
                        {editingProduct ? 'Обновить продукт' : 'Добавить продукт'} {/* Russian translation */}
                    </button>
                </form>
            )}

            <div className="product-list">
                {products.map(product => (
                    <div key={product.id} className="product-card">
                        <img src={product.image} alt={product.title} />
                        <h3>{product.title}</h3>
                        <p>${product.price}</p>
                        <p>{product.weight}г</p>
                        <p>Stock: {product.stock}</p>
                        <p>На главной: {product.isFeatured ? 'Да' : 'Нет'}</p> {/* Russian translation */}
                        <div className="product-actions">
                            <button onClick={() => handleEdit(product)}>Edit</button>
                            <button onClick={() => handleDelete(product.id)}>Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}


// import { useState, useEffect } from 'react';
// import { db } from '../../firebase';
// import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
// import { uploadImage } from '../../utils/cloudinary';

// export default function Products() {
//   const [products, setProducts] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [newProduct, setNewProduct] = useState({
//     title: '',
//     price: 0,
//     weight: 0,
//     category: 'uncategorized', // Default category
//     stock: 0,
//     image: '',
//     description: ''
//   });
//   const [showAddForm, setShowAddForm] = useState(false);
//   const [editingProduct, setEditingProduct] = useState(null);

//   // Fetch products and categories
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         // Fetch products
//         const productsSnapshot = await getDocs(collection(db, 'products'));
//         setProducts(productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));

//         // Fetch categories
//         const categoriesSnapshot = await getDocs(collection(db, 'categories'));
//         const cats = categoriesSnapshot.docs.map(doc => ({
//           id: doc.id,
//           ...doc.data()
//         }));
//         setCategories(cats);
//       } catch (error) {
//         console.error("Error fetching data:", error);
//       }
//     };

//     fetchData();
//   }, []);

//   // Handle image upload
//   const handleImageUpload = async (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       const result = await uploadImage(file);
//       setNewProduct(prev => ({ ...prev, image: result.url }));
//     }
//   };

//   // Handle delete product
//   const handleDelete = async (productId) => {
//     await deleteDoc(doc(db, 'products', productId));
//     setProducts(products.filter(product => product.id !== productId));
//   };

//   // Handle edit button click
//   const handleEdit = (product) => {
//     setEditingProduct(product);
//     setNewProduct({
//       title: product.title,
//       price: product.price,
//       weight: product.weight,
//       category: product.category,
//       stock: product.stock,
//       image: product.image,
//       description: product.description
//     });
//     setShowAddForm(true);
//   };

//   // Handle form submit for both add/edit
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       if (editingProduct) {
//         // Update existing product
//         await updateDoc(doc(db, 'products', editingProduct.id), newProduct);
//         setEditingProduct(null);
//       } else {
//         // Add new product
//         await addDoc(collection(db, 'products'), newProduct);
//       }
//       setNewProduct({ title: '', price: 0, weight: 0, category: 'burgers', stock: 0, image: '', description: '' });
//       setShowAddForm(false);
//       // Refresh product list
//       const querySnapshot = await getDocs(collection(db, 'products'));
//       setProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
//     } catch (error) {
//       console.error('Error:', error);
//     }
//   };

//   return (
//     <div className="admin-products">
//       <h2>Product Management</h2>
//       <button onClick={() => setShowAddForm(!showAddForm)}>
//         {showAddForm ? 'Cancel' : 'Add New Product'}
//       </button>

//       {showAddForm && (
//         <form onSubmit={handleSubmit}>
//           <div className="adminProductField">
//           <label htmlFor="productName">Название продукта</label>
//           <input
//             type="text"
//             id='productName'
//             placeholder="Название продукта"
//             value={newProduct.title}
//             onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
//             required
//           />
//           </div>
//           <div className="adminProductField">
//           <label htmlFor="productPrice">Цена</label>
//           <input
//             type="number"
//             id='productPrice'
//             placeholder="Цена"
//             value={newProduct.price}
//             onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
//             required
//           />
//           </div>
//           <div className="adminProductField">
//           <label htmlFor="productWeight">Вес</label>
//           <input
//             type="number"
//             id='productWeight'
//             placeholder="Вес"
//             value={newProduct.weight}
//             onChange={(e) => setNewProduct({ ...newProduct, weight: Number(e.target.value) })}
//             required
//           /> 
//           </div>
//           <div className="adminProductField">
//          <label htmlFor="productCategory">Категория</label>
//           <select
//           id='productCategory'
//         value={newProduct.category}
//         onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
//       >
//         <option value="uncategorized">Uncategorized</option>
//         {categories.map(category => (
//           <option key={category.id} value={category.slug}>
//             {category.name}
//           </option>
//         ))}
//       </select>
//       </div>
//            {/* <select
//         value={newProduct.category}
//         onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
//       >
//         <option value="uncategorized">Uncategorized</option>
//         {categories.map(category => (
//           <option key={category.id} value={category.id}>
//             {category.name}
//           </option>
//         ))}
//       </select> */}
//          <div className="adminProductField">
//        <label htmlFor="productQty">количество продукта</label>
//           <input
//             type="number"
//             id='productQty'
//             placeholder="Stock"
//             value={newProduct.stock}
//             onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
//           />
//           </div>
//                     <div className="adminProductField">
//           <label htmlFor="productDesc">Описание продукта</label>
//           <textarea
//            id='productDesc'
//             placeholder="Описание"
//             value={newProduct.description}
//             onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
//           />
//           </div>
//           <div className="adminProductField">
//           <input
//             type="file"
//             accept="image/*"
//             onChange={handleImageUpload}
//           />
//            {newProduct.image && <img src={newProduct.image} alt="Preview" style={{ maxWidth: '200px' }} />}
//           </div>

//           <button type="submit">
//             {editingProduct ? 'Update Product' : 'Add Product'}
//           </button>
//         </form>
//       )}

//       <div className="product-list">
//         {products.map(product => (
//           <div key={product.id} className="product-card">
//             <img src={product.image} alt={product.title} />
//             <h3>{product.title}</h3>
//             <p>{product.price}₽</p>
//             <p>{product.weight}г</p>
//             <p>Stock: {product.stock}</p>
//             <div className="product-actions">
//               <button onClick={() => handleEdit(product)}>Редактировать</button>
//               <button onClick={() => handleDelete(product.id)}>Удалить</button>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }