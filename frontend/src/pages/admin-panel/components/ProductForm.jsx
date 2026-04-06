  import React, { useState, useEffect } from 'react';
import apiClient from '../../../services/api';
import { X, Plus, Trash2, ChevronDown } from 'lucide-react';
import dataService from '../../../services/dataService';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

const ProductForm = ({ product, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    subcategory: '',
    fabric: [],
    gender: '',
    inStock: true
  });
  
  // Color variants array - each has price, originalPrice, color, size, stock
  const [colorVariants, setColorVariants] = useState([
    {
      id: Date.now(),
      price: '',
      originalPrice: '',
      color: '',
      size: '',
      stockQuantity: ''
    }
  ]);
  
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [fabrics, setFabrics] = useState([]);
  const [fabricDropdownOpen, setFabricDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [productImages, setProductImages] = useState({
    mainImage: null,
    subImage1: null,
    subImage2: null,
    subImage3: null
  });
  
  const [existingImages, setExistingImages] = useState({
    mainImage: null,
    subImage1: null,
    subImage2: null,
    subImage3: null
  });

  // Close fabric dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (fabricDropdownOpen) {
        setFabricDropdownOpen(false);
      }
    };
    
    if (fabricDropdownOpen) {
      document.addEventListener('click', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [fabricDropdownOpen]);

  // Prefill form when editing an existing product
  useEffect(() => {
    if (!product) return;

    const toArray = (val) => {
      if (!val) return [];
      if (Array.isArray(val)) return val;
      return String(val)
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    };
    
    // Helper to resolve image URLs
    const resolveImageUrl = (imagePath) => {
      if (!imagePath) return null;
      if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
      
      // Extract filename if it's a full path
      let filename = imagePath;
      if (imagePath.includes('\\') || imagePath.includes('/')) {
        const parts = imagePath.split(/[\\\/]/);
        filename = parts[parts.length - 1];
      }
      
      const base = apiClient?.defaults?.baseURL || '';
      return `${base}/admin/products/images/${filename}`;
    };

    setFormData({
      name: product.name || '',
      description: product.description || '',
      category: product.category || '',
      subcategory: product.subcategory || '',
      fabric: toArray(product.fabric),
      gender: product.gender || '',
      inStock: product.inStock !== false
    });
    
    // Set existing images
    setExistingImages({
      mainImage: resolveImageUrl(product.mainImage || product.imageUrl || product.image),
      subImage1: resolveImageUrl(product.subImage1),
      subImage2: resolveImageUrl(product.subImage2),
      subImage3: resolveImageUrl(product.subImage3)
    });

    if (Array.isArray(product.variants) && product.variants.length > 0) {
      setColorVariants(
        product.variants.map(v => ({
          id: v.id || Date.now() + Math.random(),
          price: v.price ?? '',
          originalPrice: v.originalPrice ?? '',
          color: v.color ?? '',
          size: v.size ?? '',
          stockQuantity: v.stockQuantity ?? v.stock ?? ''
        }))
      );
    }
  }, [product]);

  // Fetch metadata (categories, subcategories, and fabrics) when gender changes
  useEffect(() => {
    if (!formData.gender) {
      setCategories([]);
      setSubcategories([]);
      setFabrics([]);
      return;
    }

    async function fetchMetadata() {
      try {
        const res = await apiClient.get(`/admin/products/metadata?gender=${formData.gender}`);
        const { categories: cats = [], subcategories: subs = [], fabrics: fabs = [] } = res.data || {};
        
        // Convert strings to objects with id and name for consistency
        const catObjects = cats.map((name, idx) => ({ id: idx, name }));
        const subObjects = subs.map((name, idx) => ({ id: idx, name }));
        const fabObjects = fabs.map((name, idx) => ({ id: idx, name }));
        
        setCategories(catObjects);
        setSubcategories(subObjects);
        setFabrics(fabObjects);
      } catch (err) {
        console.warn('Failed to fetch metadata:', err);
        setCategories([]);
        setSubcategories([]);
        setFabrics([]);
      }
    }

    fetchMetadata();
  }, [formData.gender]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // If gender changes, clear category and fabric selections
    if (name === 'gender') {
      setFormData(prev => ({
        ...prev,
        gender: value,
        category: '',
        fabric: []
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  // Handle fabric checkbox toggle
  const handleFabricToggle = (fabricName) => {
    setFormData(prev => ({
      ...prev,
      fabric: prev.fabric.includes(fabricName)
        ? prev.fabric.filter(f => f !== fabricName)
        : [...prev.fabric, fabricName]
    }));
  };

  // Product images handler
  const handleProductImageChange = (e, key) => {
    const file = e.target.files?.[0];
    if (file) {
      setProductImages(prev => ({ ...prev, [key]: file }));
    }
  };

  // Variant helpers
  const addColorVariant = () => {
    setColorVariants(prev => ([
      ...prev,
      {
        id: Date.now(),
        price: '',
        originalPrice: '',
        color: '',
        size: '',
        stockQuantity: ''
      }
    ]));
  };

  const removeColorVariant = (variantId) => {
    if (colorVariants.length > 1) {
      setColorVariants(prev => prev.filter(v => v.id !== variantId));
    } else {
      setError('At least one color variant is required');
      setTimeout(() => setError(''), 2500);
    }
  };

  const updateVariantField = (variantId, field, value) => {
    setColorVariants(prev => prev.map(v => (
      v.id === variantId ? { ...v, [field]: value } : v
    )));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');


    // Validate required product fields
    if (!formData.name || !formData.description || !formData.category || !formData.fabric || formData.fabric.length === 0) {
      setError('Please fill all required product fields');
      setLoading(false);
      return;
    }

    // Validate each color variant
    for (let i = 0; i < colorVariants.length; i++) {
      const variant = colorVariants[i];
      if (!variant.price || !variant.originalPrice || !variant.color || !variant.stockQuantity) {
        setError(`Please fill all required fields for color variant ${i + 1}`);
        setLoading(false);
        return;
      }
    }

    try {
      const productData = {
        ...formData,
        fabric: Array.isArray(formData.fabric) ? formData.fabric.join(', ') : formData.fabric,
        category: formData.category,
        inStock: !!formData.inStock
      };

      // Create FormData for multipart upload
      const form = new FormData();
      form.append('product', new Blob([JSON.stringify(productData)], { type: 'application/json' }));
      // Append product-level images if selected
      if (productImages.mainImage) form.append('mainImage', productImages.mainImage);
      if (productImages.subImage1) form.append('subImage1', productImages.subImage1);
      if (productImages.subImage2) form.append('subImage2', productImages.subImage2);
      if (productImages.subImage3) form.append('subImage3', productImages.subImage3);
      
      // Collect all variants then append once as JSON array
      const variantsPayload = [];
      colorVariants.forEach((variant, index) => {
        const variantData = {
          price: parseFloat(variant.price),
          originalPrice: parseFloat(variant.originalPrice),
          color: variant.color,
          size: variant.size,
          stockQuantity: parseInt(variant.stockQuantity)
        };
        variantsPayload.push(variantData);
      });
      form.append('variants', new Blob([JSON.stringify(variantsPayload)], { type: 'application/json' }));

      if (product) {
        // Edit mode: update product with variants
        await dataService.updateProductWithImage(product.id, form);
      } else {
        // Add mode: create product with variants
        await dataService.addProduct(form, true);
      }
      onSave();
    } catch (err) {
      console.error('Error saving product:', err);
      
      // Extract and display backend error message if available
      const backendMessage = err.response?.data?.message || err.message;
      if (err.message?.includes('413') || err.message?.includes('Content Too Large') || err.message?.includes('MaxUploadSizeExceededException')) {
        setError('Image file is too large. Please select a smaller image or try compressing it further.');
      } else if (err.message?.includes('Network Error') || err.message?.includes('ERR_NETWORK')) {
        setError('Network connection error. Please check your connection and try again.');
      } else if (err.response?.status === 400) {
        // Display backend validation error clearly
        setError(`Validation Error: ${backendMessage}`);
      } else if (err.message?.includes('500')) {
        setError('Server error. Please try again later or contact support.');
      } else {
        setError(backendMessage || 'Failed to save product. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-heading font-bold text-foreground">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-muted rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Product Name *
              </label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Gender *
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                className="w-full h-10 px-3 rounded-md border border-border bg-background text-foreground"
              >
                <option value="">Select Gender</option>
                <option value="BOY">Boy</option>
                <option value="GIRL">Girl</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Fabric *
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFabricDropdownOpen(!fabricDropdownOpen);
                  }}
                  disabled={fabrics.length === 0 || !formData.gender}
                  className="w-full h-10 px-3 rounded-md border border-border bg-background text-foreground flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-sm">
                    {!formData.gender 
                      ? 'Select gender first'
                      : formData.fabric.length === 0 
                        ? (fabrics.length === 0 ? 'Loading fabrics...' : 'Select fabrics')
                        : `${formData.fabric.length} selected`}
                  </span>
                  <ChevronDown size={16} />
                </button>
                
                {fabricDropdownOpen && fabrics.length > 0 && (
                  <div 
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-full mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto"
                  >
                    {fabrics.map((fabric) => (
                      <label
                        key={fabric.id}
                        className="flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={formData.fabric.includes(fabric.name)}
                          onChange={() => handleFabricToggle(fabric.name)}
                          className="mr-2 h-4 w-4"
                        />
                        <span className="text-sm">{fabric.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              {formData.fabric.length > 0 && (
                <div className="mt-2 text-sm text-gray-600 flex flex-wrap gap-1">
                  {formData.fabric.map((fab, idx) => (
                    <span key={idx} className="inline-flex items-center bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {fab}
                      <button
                        type="button"
                        onClick={() => handleFabricToggle(fab)}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Subcategory *
              </label>
              <select
                name="subcategory"
                value={formData.subcategory}
                onChange={handleChange}
                required
                className="w-full h-10 px-3 rounded-md border border-border bg-background text-foreground"
                disabled={subcategories.length === 0 || !formData.gender}
              >
                <option value="">
                  {!formData.gender
                    ? 'Select gender first'
                    : subcategories.length === 0
                      ? 'Loading subcategories...'
                      : 'Select Subcategory'}
                </option>
                {subcategories.map((subcat) => (
                  <option key={subcat.id} value={subcat.name}>{subcat.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Category and Subcategory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full h-10 px-3 rounded-md border border-border bg-background text-foreground"
                disabled={categories.length === 0 || !formData.gender}
              >
                <option value="">
                  {!formData.gender 
                    ? 'Select gender first' 
                    : categories.length === 0 
                      ? 'Loading categories...' 
                      : 'Select Category'}
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.name}>{category.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Images */}
          <div className="border-t border-border pt-6 mt-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Product Images</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Main Image {product ? '' : '*'}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleProductImageChange(e, 'mainImage')}
                  className="w-full px-2 py-1.5 border border-border rounded-md bg-background text-foreground text-sm file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
                {productImages.mainImage ? (
                  <div className="mt-2">
                    <p className="text-xs text-muted-foreground mb-1">New image preview:</p>
                    <img
                      src={URL.createObjectURL(productImages.mainImage)}
                      alt="Main Preview"
                      className="w-24 h-24 object-cover rounded-md border"
                    />
                  </div>
                ) : existingImages.mainImage ? (
                  <div className="mt-2">
                    <p className="text-xs text-muted-foreground mb-1">Current image:</p>
                    <img
                      src={existingImages.mainImage}
                      alt="Current Main"
                      className="w-24 h-24 object-cover rounded-md border"
                      onError={(e) => {
                        e.target.src = '/assets/images/no_image.png';
                      }}
                    />
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Sub Image 1</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleProductImageChange(e, 'subImage1')}
                    className="w-full px-2 py-1 border border-border rounded-md bg-background text-foreground text-sm file:mr-1 file:py-0.5 file:px-2 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  />
                  {productImages.subImage1 ? (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground mb-1">New:</p>
                      <img
                        src={URL.createObjectURL(productImages.subImage1)}
                        alt="Sub 1 Preview"
                        className="w-20 h-20 object-cover rounded-md border"
                      />
                    </div>
                  ) : existingImages.subImage1 ? (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground mb-1">Current:</p>
                      <img
                        src={existingImages.subImage1}
                        alt="Current Sub 1"
                        className="w-20 h-20 object-cover rounded-md border"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  ) : null}
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Sub Image 2</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleProductImageChange(e, 'subImage2')}
                    className="w-full px-2 py-1 border border-border rounded-md bg-background text-foreground text-sm file:mr-1 file:py-0.5 file:px-2 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  />
                  {productImages.subImage2 ? (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground mb-1">New:</p>
                      <img
                        src={URL.createObjectURL(productImages.subImage2)}
                        alt="Sub 2 Preview"
                        className="w-20 h-20 object-cover rounded-md border"
                      />
                    </div>
                  ) : existingImages.subImage2 ? (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground mb-1">Current:</p>
                      <img
                        src={existingImages.subImage2}
                        alt="Current Sub 2"
                        className="w-20 h-20 object-cover rounded-md border"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  ) : null}
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Sub Image 3</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleProductImageChange(e, 'subImage3')}
                    className="w-full px-2 py-1 border border-border rounded-md bg-background text-foreground text-sm file:mr-1 file:py-0.5 file:px-2 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  />
                  {productImages.subImage3 ? (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground mb-1">New:</p>
                      <img
                        src={URL.createObjectURL(productImages.subImage3)}
                        alt="Sub 3 Preview"
                        className="w-20 h-20 object-cover rounded-md border"
                      />
                    </div>
                  ) : existingImages.subImage3 ? (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground mb-1">Current:</p>
                      <img
                        src={existingImages.subImage3}
                        alt="Current Sub 3"
                        className="w-20 h-20 object-cover rounded-md border"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Color Variants Section */}
          <div className="border-t border-border pt-6 mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-foreground">Color Variants</h3>
              <Button 
                type="button" 
                onClick={addColorVariant}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Plus size={16} />
                Add Color Variant
              </Button>
            </div>

            {colorVariants.map((variant, index) => (
              <div key={variant.id} className="mb-6 p-4 border border-border rounded-lg bg-muted/20">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-medium text-foreground">Variant {index + 1}</h4>
                  {colorVariants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeColorVariant(variant.id)}
                      className="text-red-500 hover:text-red-700 flex items-center gap-1 text-sm"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  )}
                </div>

                {/* Variant Fields: Price, Original Price, Color, Size, Stock */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Price *
                    </label>
                    <Input
                      type="number"
                      value={variant.price}
                      onChange={(e) => updateVariantField(variant.id, 'price', e.target.value)}
                      required
                      placeholder="0.00"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Original Price *
                    </label>
                    <Input
                      type="number"
                      value={variant.originalPrice}
                      onChange={(e) => updateVariantField(variant.id, 'originalPrice', e.target.value)}
                      required
                      placeholder="0.00"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Color *
                    </label>
                    <Input
                      value={variant.color}
                      onChange={(e) => updateVariantField(variant.id, 'color', e.target.value)}
                      required
                      placeholder="e.g., Red, Blue"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Size *
                    </label>
                    <Input
                      value={variant.size}
                      onChange={(e) => updateVariantField(variant.id, 'size', e.target.value)}
                      required
                      placeholder="e.g., S, M, L"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Stock *
                    </label>
                    <Input
                      type="number"
                      value={variant.stockQuantity}
                      onChange={(e) => updateVariantField(variant.id, 'stockQuantity', e.target.value)}
                      required
                      placeholder="0"
                    />
                  </div>
                </div>

                
              </div>
            ))}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Description * (You can include features here)
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={5}
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              placeholder="Enter product description and features. You can add 'Key Features:' followed by your feature list."
            />
            <p className="text-xs text-muted-foreground mt-1">
              Tip: Add features by writing "Key Features:" followed by your features in separate lines
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              name="inStock"
              checked={formData.inStock}
              onChange={handleChange}
              className="w-4 h-4 text-primary border-border rounded"
            />
            <label className="text-sm font-medium text-foreground">
              In Stock
            </label>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Product'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;