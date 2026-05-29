import { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, addDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { uploadImage } from '../../utils/cloudinary';
import Loader from '../../components/Loader';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [image1, setImage1] = useState(null);
  const [image2, setImage2] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'categories'));
        setCategories(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleImageUpload = async (e, setImage) => {
    const file = e.target.files[0];
    if (file) {
      setUploading(true);
      try {
        const result = await uploadImage(file);
        setImage(result.url);
      } catch (error) {
        console.error('Upload failed:', error);
      }
      setUploading(false);
    }
  };

  const handleAddCategory = async () => {
    if (newCategory.trim() && image1 && image2) {
      const slug = newCategory.toLowerCase().replace(/\s+/g, '-');
      await addDoc(collection(db, 'categories'), {
        name: newCategory,
        slug,
        image1,
        image2,
      });
      setNewCategory('');
      setImage1(null);
      setImage2(null);
      const snapshot = await getDocs(collection(db, 'categories'));
      setCategories(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    await deleteDoc(doc(db, 'categories', categoryId));
    setCategories(categories.filter((cat) => cat.id !== categoryId));
  };

  if (loading) return <Loader small label="Categories" />;

  return (
    <div className="categories-management categories-management--fashion">
      <h2>Categories</h2>

      <div className="admin-category-form">
        <input
          type="text"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          placeholder="Category name"
        />
        <div className="image-uploads">
          <label>
            Image 1
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, setImage1)}
              disabled={uploading}
            />
          </label>
          <label>
            Image 2
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, setImage2)}
              disabled={uploading}
            />
          </label>
        </div>
        {(image1 || image2) && (
          <div className="admin-category-card__images">
            {image1 && <img src={image1} alt="Preview 1" />}
            {image2 && <img src={image2} alt="Preview 2" />}
          </div>
        )}
        <button
          type="button"
          onClick={handleAddCategory}
          disabled={uploading || !newCategory || !image1 || !image2}
        >
          {uploading ? 'Uploading…' : 'Add category'}
        </button>
      </div>

      <div className="admin-categories-grid">
        {categories.map((category) => (
          <article key={category.id} className="admin-category-card">
            <span className="admin-category-card__name">{category.name}</span>
            <span style={{ fontSize: '0.75rem', color: '#888' }}>/{category.slug}</span>
            <div className="admin-category-card__images">
              {category.image1 && <img src={category.image1} alt="" />}
              {category.image2 && <img src={category.image2} alt="" />}
            </div>
            <button type="button" onClick={() => handleDeleteCategory(category.id)}>
              Delete
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

export default Categories;
