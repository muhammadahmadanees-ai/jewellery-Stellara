"use client";
import {useDialog} from './useDialog';
import StoreImage from './StoreImage';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { slugify } from '../lib/slug';
import { fetchCollectionsCached, fetchSearchIndex } from '../supabase';
import RecentlyViewed from './RecentlyViewed';

  const buildTree = (items) => {
    const itemMap = {};
    const roots = [];

    items.forEach(item => {
      itemMap[item.id] = { ...item, children: [] };
    });

    items.forEach(item => {
      const mapped = itemMap[item.id];
      if (mapped.parentId && itemMap[mapped.parentId]) {
        itemMap[mapped.parentId].children.push(mapped);
      } else {
        roots.push(mapped);
      }
    });

    const sortTree = (node) => {
      if (node.children) {
        node.children.sort((a, b) => (a.order || 0) - (b.order || 0));
        node.children.forEach(sortTree);
      }
    };
    roots.forEach(sortTree);
    roots.sort((a, b) => (a.order || 0) - (b.order || 0));
    return roots;
  };

// Known public collection routes are available even on static editorial pages.
const publicCollections = [
  {id:'zircon-earrings',slug:'zircon-earrings',name:'Zircon Earrings'},
  {id:'zircon-pendants',slug:'zircon-pendants',name:'Zircon Pendants'},
  {id:'zircon-pendant-set',slug:'zircon-pendant-set',name:'Zircon Pendant Sets'},
];
const expandedTree = roots => Object.fromEntries(roots.flatMap(r => [[r.id,true], ...r.children.map(c => [c.id,true])]));
const MenuDrawer = ({ isOpen, onClose, onOpenProduct, initialCollections = publicCollections }) => {
  const [treeRoots, setTreeRoots] = useState(() => buildTree(initialCollections));
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedNodes, setExpandedNodes] = useState(() => expandedTree(treeRoots));

  const drawerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const fetchAllData = async () => {
      try {
        setLoading(true);
        // 1. Fetch Collections (cached)
        const cachedCols = await fetchCollectionsCached();
        
        const cols = [];
        cachedCols.forEach((rawData) => {
          const data = {};
          for (let key in rawData) {
              const cleanKey = key.toLowerCase().replace(/[\s_]+/g, '');
              data[cleanKey] = rawData[key];
          }
          cols.push({
            id: rawData.id,
            name: data.name || data.title || 'Unnamed',
            slug: slugify(data.name || data.title || 'unnamed'),
            desc: data.description || data.desc || data.detail || '',
            img: data.img || data.imageurl || data.imgurl || data.image || data.pic || '',
            parentId: data.parentid || '',
            type: data.type || 'collection',
            order: data.order !== undefined ? Number(data.order) : 0
          });
        });


        const roots = buildTree(cols);
        if (roots.length) setTreeRoots(roots);

        // Auto-expand top levels
        const initialExpanded = {};
        roots.forEach(r => {
          initialExpanded[r.id] = true;
          if (r.children) {
            r.children.forEach(c => {
              initialExpanded[c.id] = true;
            });
          }
        });
        if (roots.length) setExpandedNodes(initialExpanded);

        // 2. Fetch all products from all collections for search indexing (cached)
        const productsIndex = [];
        const catalogue = await fetchSearchIndex();
        for (const col of cols) {
          if (col.type === 'category') continue; // only leaf collections hold products
          try {
            const cachedProducts = catalogue.filter(p => p.collection_id === col.id);
            
            cachedProducts.forEach((rawData) => {
              const pData = {};
              for (let key in rawData) {
                  const cleanKey = key.toLowerCase().replace(/[\s_]+/g, '');
                  pData[cleanKey] = rawData[key];
              }
              productsIndex.push({
                id: rawData.id,
                name: pData.name || pData.title || 'Unnamed',
                desc: pData.description || pData.desc || pData.detail || '',
                img: pData.img || pData.imageurl || pData.imgurl || pData.image || pData.pic || '',
                price: pData.price || pData.cost || '',
                discount_price: rawData.discount_price !== undefined ? rawData.discount_price : pData.discountprice || null,
                refcode: pData.refcode || pData.referencecode || pData.code || '',
                sizes: pData.sizes || pData.size || pData.availablesizes || pData.available_sizes || '',
                collectionId: col.id,
                collectionName: col.name
              });
            });
          } catch (pe) {
            console.warn(`Could not index products for collection ${col.name}:`, pe);
          }
        }
        setAllProducts(productsIndex);

      } catch (err) {
        console.error("Error fetching data for menu drawer:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [isOpen]);

  const query = searchQuery.toLowerCase().trim();
  const searchResults = query ? allProducts.filter(p => {
    const text = [p.name,p.refcode,p.collectionName,p.desc].join(' ').toLowerCase();
    return query.split(/\s+/).every(word => text.includes(word));
  }).sort((a,b) => Number(b.name.toLowerCase().startsWith(query)) - Number(a.name.toLowerCase().startsWith(query))) : [];

  useDialog(drawerRef,isOpen,onClose);



  const toggleExpand = (nodeId, e) => {
    e.stopPropagation();
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  // Render Category tree recursively inside the drawer
  const renderTreeNodes = (nodes) => {
    return (
      <ul className="drawer-tree-list">
        {nodes.map(node => {
          const isCategory = node.type === 'category';
          const isExpanded = !!expandedNodes[node.id];
          const hasChildren = node.children && node.children.length > 0;

          return (
            <li key={node.id} className="drawer-tree-node">
              {isCategory ? (
                <button type="button" className={`drawer-tree-node-header ${isExpanded ? 'expanded' : ''}`}
                  aria-expanded={isExpanded} onClick={e => toggleExpand(node.id, e)}
                  style={{width:'100%',border:0,background:isExpanded?undefined:'transparent',textAlign:'left'}}>
                  <span className="drawer-tree-toggle" aria-hidden="true"><i className={`fas ${isExpanded ? 'fa-minus' : 'fa-plus'} toggle-icon`}></i></span>
                  <i aria-hidden="true" className={`fas ${isExpanded ? 'fa-folder-open' : 'fa-folder'} node-icon`}></i>
                  <span className="node-name">{node.name}</span>
                </button>
              ) : (
                <Link className="drawer-tree-node-header" href={'/collections/' + (node.slug || slugify(node.name))}
                  onClick={onClose}>
                  <span className="drawer-tree-indent-dot" aria-hidden="true"><i className="far fa-circle"></i></span>
                  <i className="fas fa-layer-group node-icon" aria-hidden="true"></i>
                  <span className="node-name">{node.name}</span>
                </Link>
              )}
              {isCategory && hasChildren && (
                <div className={`drawer-tree-subnodes-wrapper ${isExpanded ? 'expanded' : ''}`}>
                  <div className="drawer-tree-subnodes-inner">
                    <div className="drawer-tree-subnodes">
                      {renderTreeNodes(node.children)}
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className={`drawer-backdrop ${isOpen ? 'show' : ''}`} 
        onClick={onClose}
      />

      {/* Main Drawer Panel */}
      <aside 
        ref={drawerRef} role="dialog" aria-modal="true" aria-label="Browse jewellery" inert={!isOpen}
        className={`menu-drawer ${isOpen ? 'open' : ''}`}
      >
        {/* Header / Close button */}
        <div className="drawer-header">
          <h3 id="menu-heading">Menu</h3>
          <button className="drawer-close-btn" onClick={onClose} aria-label="Close Menu">
            &times;
          </button>
        </div>

        <div className="drawer-body">
          {/* 1. Global Product Search Bar */}
          <div className="drawer-search-wrap">
            <div className="search-input-container">
              <i className="fas fa-search search-bar-icon"></i>
              <input 
                type="text" 
                placeholder="Search products by name or ref..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                aria-label="Search by design, collection or code" className="drawer-search-input"
              />
              {searchQuery && (
                <button className="search-clear-btn" aria-label="Clear search" onClick={() => setSearchQuery('')}>
                  &times;
                </button>
              )}
            </div>

            {/* Live Search Results */}
            {searchQuery && (
              <div className="drawer-search-results" aria-live="polite">
                {loading ? <p>Searching designs…</p> : searchResults.length === 0 ? (
                  <p className="no-search-results">No products match your search.</p>
                ) : (
                  <div className="search-results-list">
                     {searchResults.map(prod => {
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
                      const displayImg = getDisplayImg(prod.img);
                      return (
                      <div 
                        key={prod.id} 
                        className="search-result-item" role="button" tabIndex={0}
                        onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.currentTarget.click()}}}
                        onClick={() => {
                          onOpenProduct(prod);
                          onClose();
                          setSearchQuery('');
                        }}
                      >
                        <div className="search-result-thumb" style={{ overflow: 'hidden' }}>
                          {displayImg && <StoreImage slot={160} src={displayImg} alt=""
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                        </div>
                        <div className="search-result-info">
                          <div className="search-result-name-row">
                            <span className="search-result-name">{prod.name}</span>
                            {prod.refcode && <span className="ref-code search-ref-code">{prod.refcode}</span>}
                          </div>
                          <span className="search-result-collection">{prod.collectionName}</span>
                          {prod.price && (
                            <span className="search-result-price">
                              {prod.discount_price ? (
                                <>
                                  <s style={{ color: '#999', marginRight: '6px', fontSize: '0.85em' }}>
                                    Rs. {Number(prod.price).toLocaleString()}
                                  </s>
                                  <strong style={{ color: '#8B1A1A' }}>
                                    Rs. {Number(prod.discount_price).toLocaleString()}
                                  </strong>
                                  {Number(prod.price) > Number(prod.discount_price) && (
                                    <span style={{
                                      fontSize: '0.7rem',
                                      background: '#fef2f2',
                                      color: '#991b1b',
                                      padding: '1px 5px',
                                      borderRadius: '4px',
                                      border: '0.5px solid #fee2e2',
                                      fontWeight: '600',
                                      marginLeft: '6px'
                                    }}>
                                      {Math.round((1 - Number(prod.discount_price) / Number(prod.price)) * 100)}% OFF
                                    </span>
                                  )}
                                </>
                              ) : (
                                `Rs. ${Number(prod.price).toLocaleString()}`
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Navigation Links */}
          <div className="drawer-section">
            <h4 className="drawer-section-title">Navigation</h4>
            <ul className="drawer-nav-list">
              <li><Link href="/shop" onClick={onClose}>Shop all jewellery</Link></li>
              <li><Link href="/shop?saved=1" onClick={onClose}>Saved pieces</Link></li>
              <li><Link href="/shop?compare=1" onClick={onClose}>Compare pieces</Link></li>
              <li><Link href="/#box" onClick={onClose}>My jewellery box</Link></li>
              <li><Link href="/#guides" onClick={onClose}>Guides</Link></li>
              <li>
                <Link href="/" onClick={() => onClose()}>
                  <i className="fas fa-home section-link-icon"></i> Home
                </Link>
              </li>
              <li>
                <Link href="/collections" onClick={() => onClose()}>
                  <i className="fas fa-cubes section-link-icon"></i> Collections
                </Link>
              </li>
              <li>
                <Link href="/about" onClick={() => onClose()}>
                  <i className="fas fa-info-circle section-link-icon"></i> About
                </Link>
              </li>
              <li>
                <Link href="/faq" onClick={() => onClose()}>
                  <i className="fas fa-question-circle section-link-icon"></i> FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" onClick={() => onClose()}>
                  <i className="fas fa-envelope section-link-icon"></i> Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Collapsible Category Tree */}
          <div className="drawer-section">
            <h4 className="drawer-section-title">Collections Catalog</h4>
            <div className="drawer-tree-container">
              {renderTreeNodes(treeRoots)}
            </div>
          </div>

          <RecentlyViewed onOpenProduct={(prod) => {
            onOpenProduct(prod);
            onClose();
          }} />
        </div>
      </aside>
    </>
  );
};

export default MenuDrawer;
