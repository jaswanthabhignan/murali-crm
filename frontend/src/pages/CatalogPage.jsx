import React, { useMemo, useState } from 'react';
import { Filter, Wind, Tv, Refrigerator, Waves, Plus, Edit3 } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function CatalogPage({
  products,
  selectedStore,
  onCreateLeadFromProduct,
  onEditProduct,
}) {
  const [category, setCategory] = useState('Air Conditioners');
  const [subcategory, setSubcategory] = useState('All');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [sortBy, setSortBy] = useState('featured');

  const categories = ['All', 'Air Conditioners', 'TVs', 'Refrigerators', 'Washing Machines'];

  const categoryProducts = useMemo(() => {
    return category === 'All'
      ? products
      : products.filter((p) => p.category === category);
  }, [products, category]);

  const subcategories = useMemo(() => {
    const subs = Array.from(new Set(categoryProducts.map((p) => p.subcategory)));
    return ['All', ...subs];
  }, [categoryProducts]);

  const brandCounts = useMemo(() => {
    const counts = {};
    categoryProducts.forEach((p) => {
      counts[p.brand] = (counts[p.brand] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]));
  }, [categoryProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...categoryProducts];
    if (subcategory !== 'All') {
      list = list.filter((p) => p.subcategory === subcategory);
    }
    if (selectedBrands.length > 0) {
      list = list.filter((p) => selectedBrands.includes(p.brand));
    }
    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.store_price - b.store_price);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.store_price - a.store_price);
    } else if (sortBy === 'discount_desc') {
      list.sort((a, b) => b.discount_percent - a.discount_percent);
    }
    return list;
  }, [categoryProducts, subcategory, selectedBrands, sortBy]);

  function handleCategorySwitch(nextCat) {
    setCategory(nextCat);
    setSubcategory('All');
    setSelectedBrands([]);
  }

  function toggleBrand(brand) {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  }

  function getCategoryIcon(cat) {
    if (cat === 'TVs') return <Tv size={42} strokeWidth={1.5} />;
    if (cat === 'Refrigerators') return <Refrigerator size={42} strokeWidth={1.5} />;
    if (cat === 'Washing Machines') return <Waves size={42} strokeWidth={1.5} />;
    return <Wind size={42} strokeWidth={1.5} />;
  }

  function getStockCount(product) {
    const map = product.stock_by_store || {};
    if (selectedStore && selectedStore !== 'all') {
      return map[selectedStore] ?? 0;
    }
    return Object.values(map).reduce((sum, n) => sum + Number(n || 0), 0);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{category === 'All' ? 'All Home Appliances' : category}</h1>
          <p className="page-subtitle">
            Split &amp; window ACs, 4K TVs, refrigerators, and washers from leading brands, with
            installation by our store teams.
          </p>
        </div>
      </div>

      {/* Category & Subcategory Pills (Matches Screenshot 1) */}
      <div className="filter-pills" style={{ marginBottom: 10 }}>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`filter-pill ${category === cat ? 'active' : ''}`}
            onClick={() => handleCategorySwitch(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {subcategories.length > 2 && (
        <div className="filter-pills" style={{ marginBottom: 14 }}>
          {subcategories.map((sub) => (
            <button
              key={sub}
              className={`filter-pill ${subcategory === sub ? 'active' : ''}`}
              onClick={() => setSubcategory(sub)}
            >
              {sub === 'All' ? `All ${category}` : sub}
            </button>
          ))}
        </div>
      )}

      <div className="indicative-banner">
        <span>
          Showing <strong>{filteredProducts.length}</strong> of{' '}
          <strong>{categoryProducts.length}</strong> products in Andhra Pradesh stores.
        </span>
        <span>
          Indicative pricing: Your store confirms current store discounts and installation terms.
        </span>
      </div>

      <div className="catalog-layout">
        <aside className="catalog-sidebar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 800, fontSize: 15 }}>
            <Filter size={16} />
            Filters
          </div>

          <div className="filter-group-title">Sort By</div>
          <select
            className="form-control"
            style={{ width: '100%' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="featured">Featured / Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount_desc">Highest Discount %</option>
          </select>

          <div className="filter-group-title">Brands</div>
          <div>
            {brandCounts.map(([brand, count]) => (
              <div className="filter-checkbox-row" key={brand}>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand)}
                    onChange={() => toggleBrand(brand)}
                  />
                  <span>{brand}</span>
                </label>
                <span className="filter-count">{count}</span>
              </div>
            ))}
          </div>

          {selectedBrands.length > 0 && (
            <button
              className="btn-link"
              style={{ marginTop: 10 }}
              onClick={() => setSelectedBrands([])}
            >
              Clear Brand Filters
            </button>
          )}
        </aside>

        <div className="catalog-grid">
          {filteredProducts.map((product) => {
            const stock = getStockCount(product);
            return (
              <div className="product-card" key={product.id}>
                <div className="product-visual">
                  <div className="product-badges-top">
                    <span className="pill-brand">{product.brand}</span>
                    {product.discount_percent > 0 && (
                      <span className="pill-discount">{product.discount_percent}% off</span>
                    )}
                    {product.is_price_drop && <span className="pill-pricedrop">Price Drop</span>}
                  </div>
                  <div className="product-illustration">{getCategoryIcon(product.category)}</div>
                </div>

                <div className="product-body">
                  <div className="product-sku-line">
                    {product.model_code} · SKU {product.sku}
                  </div>
                  <h3 className="product-name">{product.name}</h3>

                  <div className="product-specs">
                    {(product.specs || []).map((spec) => (
                      <span className="spec-chip" key={spec}>
                        {spec}
                      </span>
                    ))}
                  </div>

                  <div className="product-pricing">
                    <div>
                      <div className="price-from-label">From</div>
                      <div className="price-main">{formatINR(product.store_price)}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="price-mrp">MRP {formatINR(product.mrp)}</div>
                    </div>
                  </div>

                  <div className="product-stock-row">
                    <span>
                      Stock:{' '}
                      <strong style={{ color: stock > 0 ? 'var(--emerald-600)' : 'var(--rose-600)' }}>
                        {stock} units
                      </strong>
                    </span>
                    <span>
                      Install:{' '}
                      {product.default_install_fee > 0
                        ? formatINR(product.default_install_fee)
                        : 'Free'}
                    </span>
                  </div>

                  <div className="product-actions">
                    <button
                      className="btn btn-outline btn-xs"
                      onClick={() => onEditProduct(product)}
                    >
                      <Edit3 size={13} />
                      Edit Price
                    </button>
                    <button
                      className="btn btn-primary btn-xs"
                      onClick={() => onCreateLeadFromProduct(product)}
                    >
                      <Plus size={13} />
                      Quote Lead
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
