"use client";
import {useDialog} from './useDialog';
import StoreImage from './StoreImage';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, getAllProductsFromCache } from '../supabase';

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const SearchModal = ({ onClose, onOpenProduct }) => {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const panel = useRef(null);
  useDialog(panel,true,onClose);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    let active=true;
    const searchProducts = async () => {
      if (!query.trim()) {
        setLoading(false);
        setResults([]);
        return;
      }
      setLoading(true);

      const allProds = getAllProductsFromCache();
      if (allProds) {
        const lowerQuery = query.toLowerCase();
        const localResults = allProds.filter(
          (p) =>
            (p.name || '').toLowerCase().includes(lowerQuery) ||
            (p.refcode || '').toLowerCase().includes(lowerQuery)
        );
        setResults(localResults);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('client_products')
          .select('*')
          .or(`name.ilike.%${query}%,refcode.ilike.%${query}%`);

        if (!active) return;
        if (error) throw error;
        setResults(data || []);
      } catch (err) {
        if(active) setResults([]);
        console.error('Search error:', err);
      } finally {
        if(active) setLoading(false);
      }
    };

    const timeoutId = setTimeout(searchProducts, 300);
    return () => { active=false; clearTimeout(timeoutId); };
  }, [query]);

  const handleResultClick = (rawData) => {
    const data = {};
    for (let key in rawData) {
      const cleanKey = key.toLowerCase().replace(/[\s_]+/g, '');
      data[cleanKey] = rawData[key];
    }
    const product = {
      ...rawData,
      id: rawData.id,
      name: data.name || data.title || 'Unnamed',
      desc: data.description || data.desc || data.detail || '',
      img: data.imageurl || data.imgurl || data.image || data.img || data.pic || '',
      sizesImg: data.sizesimageurl || data.sizeimage || data.sizesimage || data.sizepic || '',
      sizes: data.sizes || data.size || data.availablesizes || data.available_sizes || '',
      refcode: data.refcode || data.referencecode || data.code || data.refercode || '',
      price: data.price || data.cost || '',
      discount_price: rawData.discount_price !== undefined ? rawData.discount_price : data.discountprice || null,
    };
    onClose();
    if (onOpenProduct) {
      onOpenProduct(product);
    } else {
      router.push(`/products/${slugify(product.name)}`);
    }
  };

  return (
    <div className="modal show" onClick={onClose} style={{ zIndex: 10000, alignItems: 'flex-start', paddingTop: '10vh' }}>
      <div ref={panel} role="dialog" aria-label="Search products" aria-modal="true" className="modal-content" onClick={(e) => e.stopPropagation()} style={{ width: '90%', maxWidth: '600px', padding: '1.5rem', borderRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>Search Products</h3>
          <button aria-label="Close search" className="close-btn" onClick={onClose} style={{ position: 'static', padding: '0' }}>
            &times;
          </button>
        </div>
        <div style={{ position: 'relative' }}>
          <i className="fas fa-search" style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#888' }}></i>
          <input
            ref={inputRef} aria-label="Search by name or code"
            type="text"
            placeholder="Search by name or code..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: '100%', padding: '12px 15px 12px 40px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem', outline: 'none' }}
          />
        </div>
        <div style={{ marginTop: '1rem', maxHeight: '50vh', overflowY: 'auto' }}>
          <span role="status" style={{position:"absolute",clipPath:"inset(50%)"}}>{loading?"Searching":query.trim()?results.length+" results":""}</span>
          {loading && <p style={{ textAlign: 'center', color: '#888', padding: '1rem 0' }}>Searching...</p>}
          {!loading && query.trim() && results.length === 0 && (
            <p style={{ textAlign: 'center', color: '#888', padding: '1rem 0' }}>No products found for "{query}"</p>
          )}
          {!loading &&
            results.map((item) => {
              const getDisplayImg = (imgField) => {
                if (!imgField) return '';
                if (imgField.trim().startsWith('{')) {
                  try {
                    const parsed = JSON.parse(imgField);
                    return (parsed.images && parsed.images[0]) || '';
                  } catch { /* Optional cached data may be absent or invalid. */ }
                }
                return imgField;
              };
              const displayImg = getDisplayImg(item.img || '');
              return (
                <button type="button"
                  key={item.id}
                  onClick={() => handleResultClick(item)}
                  style={{ display: 'flex', alignItems: 'center', width:'100%', background:'transparent', border:0, textAlign:'left', padding: '10px', borderBottom: '1px solid #eee', cursor: 'pointer', transition: 'background 0.2s' }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#f9f9f9')}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  {displayImg ? (
                    <StoreImage slot={160} src={displayImg} alt={item.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px', marginRight: '15px' }} />
                  ) : (
                    <div style={{ width: '50px', height: '50px', backgroundColor: '#eee', borderRadius: '4px', marginRight: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fas fa-image" style={{ color: '#ccc' }}></i>
                    </div>
                  )}
                  <div>
                    <h4 style={{ margin: 0, fontSize: '1rem', color: '#333' }}>{item.name}</h4>
                    {item.refcode && <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#888' }}>Code: {item.refcode}</p>}
                  </div>
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
