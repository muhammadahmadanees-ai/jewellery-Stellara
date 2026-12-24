"use client";
import { cleanCollectionDescription } from '../lib/collectionDescription';
import StoreImage from './StoreImage';
import Link from 'next/link';
import { recordRecentlyViewed } from '../lib/recentlyViewed';
import { useEffect, useState } from 'react';
import { fetchCollectionsCached, getCollectionsCache } from '../supabase';
import RecentlyViewed from './RecentlyViewed';

import { slugify } from '../lib/slug';

// Inline compact best sellers widget for sidebar
const SidebarBestSellers = ({ items }) => {
  if (items.length === 0) return null;

  const getImg = (imgField) => {
    if (!imgField) return '';
    if (imgField.trim().startsWith('{')) {
      try { const p = JSON.parse(imgField); return (p.images && p.images[0]) || ''; } catch { /* Optional cached data may be absent or invalid. */ }
    }
    return imgField;
  };

  return (
    <div className="drawer-section" style={{ marginTop: '18px', paddingTop: '18px', borderTop: '1px solid #eaeaea' }}>
      <h4 className="sidebar-title drawer-section-title" style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <i className="fas fa-crown" style={{ color: '#d97706', fontSize: '0.75rem' }}></i> Best Sellers
      </h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {items.map((item, idx) => {
          const img = getImg(item.img);
          const hasDiscount = item.discount_price && Number(item.discount_price) > 0;
          const price = hasDiscount ? Number(item.discount_price) : Number(item.price);
          return (
            <Link
              key={item.id}
              href={"/products/" + slugify(item.name)}
              onClick={() => recordRecentlyViewed(item)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer',
                padding: '8px', borderRadius: '8px', transition: 'background 0.2s',
                textDecoration: 'none', border: '1px solid transparent'
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#faf8f5'; e.currentTarget.style.borderColor = '#e8dcc8'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
            >
              {/* Rank badge */}
              <span style={{
                minWidth: '18px', height: '18px', borderRadius: '50%',
                background: idx === 0 ? '#d97706' : idx === 1 ? '#9ca3af' : '#b45309',
                color: '#fff', fontSize: '0.65rem', fontWeight: '700',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>{idx + 1}</span>
              {/* Thumbnail */}
              {img ? (
                <StoreImage slot={400} src={img} alt={item.name}
                  style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0, border: '1px solid #f0ebe3' }} />
              ) : (
                <div style={{ width: '42px', height: '42px', background: '#f3f4f6', borderRadius: '6px', flexShrink: 0 }} />
              )}
              {/* Name + Price */}
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '600', color: '#1a1a1c', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '160px' }}>
                  {item.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#d97706', fontWeight: '600', marginTop: '2px' }}>
                  Rs. {price.toLocaleString('en-PK')}
                  {hasDiscount && (
                    <span style={{ color: '#aaa', fontWeight: '400', textDecoration: 'line-through', marginLeft: '6px', fontSize: '0.7rem' }}>
                      Rs. {Number(item.price).toLocaleString('en-PK')}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

  // Construct hierarchy dynamically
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

  const processCollectionsData = (querySnapshot) => {
    if (!querySnapshot || !Array.isArray(querySnapshot)) return { cols: [], roots: [], initialExpanded: {} };
    const cols = [];
    querySnapshot.forEach((rawData) => {
      const data = {};
      for (let key in rawData) {
          const cleanKey = key.toLowerCase().replace(/[\s_]+/g, '');
          data[cleanKey] = rawData[key];
      }
      const catName = data.name || data.title || 'Unnamed';
      let imgUrl = data.img || data.imageurl || data.imgurl || data.image || data.pic || '';
      cols.push({
        id: rawData.id,
        name: catName,
        desc: cleanCollectionDescription(data.description || data.desc || data.detail),
        img: imgUrl,
        parentId: data.parentid || data.parent_id || '',
        type: data.type || 'collection', // default to collection
        order: data.order !== undefined ? Number(data.order) : 0
      });
    });

    const roots = buildTree(cols);
    const initialExpanded = {};
    roots.forEach(r => {
      initialExpanded[r.id] = true;
      if (r.children) {
        r.children.forEach(c => {
          initialExpanded[c.id] = true;
        });
      }
    });
    return { cols, roots, initialExpanded };
  };


const Collections = ({ bestSellers = [], initialCollections = null, onSelectCollection, onOpenProduct }) => {

  const cachedSnapshot = initialCollections || getCollectionsCache();
  const initialData = cachedSnapshot ? processCollectionsData(cachedSnapshot) : null;

  const [collections, setCollections] = useState(initialData ? initialData.cols : []);
  const [treeRoots, setTreeRoots] = useState(initialData ? initialData.roots : []);
  const [loading, setLoading] = useState(!cachedSnapshot);
  const [error, setError] = useState(false);
  const [loadTimeout, setLoadTimeout] = useState(false);
  
  // Navigation states
  const [activeNode, setActiveNode] = useState(null); // Selected category node in tree
  const [expandedNodes, setExpandedNodes] = useState(initialData ? initialData.initialExpanded : {});

  useEffect(() => {
    if (cachedSnapshot) return; // Skip if loaded from cache

    const timer = setTimeout(() => {
      if (!cachedSnapshot) {
        setLoadTimeout(true);
      }
    }, 6000);

    const fetchCollections = async () => {
      try {
        const querySnapshot = await fetchCollectionsCached();
        clearTimeout(timer);
        const { cols, roots, initialExpanded } = processCollectionsData(querySnapshot);

        setCollections(cols);
        setTreeRoots(roots);
        setExpandedNodes(initialExpanded);
      } catch (err) {
        console.error("Error fetching collections", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchCollections();
    return () => clearTimeout(timer);
  }, [cachedSnapshot]);



  // Toggle tree node expansion
  const toggleExpand = (nodeId, e) => {
    e.stopPropagation();
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  // Select node in the explorer
  const selectNode = (node) => {
    if (node === null) {
      setActiveNode(null);
    } else if (node.type === 'collection') {
      onSelectCollection(node);
    } else {
      setActiveNode(node);
    }
  };

  // Get active directory content
  const getActiveContent = () => {
    if (!activeNode) {
      return treeRoots;
    }
    return activeNode.children || [];
  };

  // Get breadcrumbs path list
  const getBreadcrumbs = () => {
    const crumbs = [];
    let current = activeNode;
    while (current) {
      crumbs.unshift(current);
      current = collections.find(c => c.id === current.parentId);
    }
    return crumbs;
  };

  // Recursively render Left Sidebar Tree List
  const renderTreeNodes = (nodes) => {
    return (
      <ul className="tree-list">
        {nodes.map(node => {
          const isCategory = node.type === 'category';
          const isExpanded = !!expandedNodes[node.id];
          const isActive = activeNode?.id === node.id;
          const hasChildren = node.children && node.children.length > 0;

          return (
            <li key={node.id} className={`tree-node ${isActive ? 'active' : ''}`}>
              <div 
                className="tree-node-header" 
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  if (isCategory) {
                    toggleExpand(node.id, e);
                  }
                  selectNode(node);
                }}
              >
                {isCategory ? (
                  <span className="tree-toggle" onClick={(e) => { e.stopPropagation(); toggleExpand(node.id, e); }}>
                    <i className={`fas ${isExpanded ? 'fa-minus' : 'fa-plus'} toggle-icon`}></i>
                  </span>
                ) : (
                  <span className="tree-indent-dot"><i className="far fa-circle"></i></span>
                )}
                <i className={`fas ${isCategory ? (isExpanded ? 'fa-folder-open' : 'fa-folder') : 'fa-layer-group'} node-icon`}></i>
                <span className="node-name" style={{ fontWeight: 'bold' }}>{node.name}</span>
              </div>
              
              {isCategory && hasChildren && (
                <div className={`tree-subnodes-wrapper ${isExpanded ? 'expanded' : ''}`}>
                  <div className="tree-subnodes-inner">
                    <div className="tree-subnodes">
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

  const activeContent = getActiveContent();
  const breadcrumbs = getBreadcrumbs();

  return (
    <section id="collections" className="section bg-dark">
      <div className="container">
        <div className="section-header">
          <h2 id="our-collections">Our Collections</h2>
          <p>Compare zircon studs and drops, pendants with chains and matching sets.</p>
        </div>

        {loading && !loadTimeout ? (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: '#646464' }}>
            <i className="fas fa-circle-notch fa-spin fa-2x"></i>
          </div>
        ) : (error || loadTimeout || collections.length === 0) ? (
          <div style={{
            maxWidth: '550px',
            margin: '2rem auto',
            padding: '2.5rem 2rem',
            background: '#ffffff',
            borderRadius: '12px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
            border: '1px solid rgba(0, 0, 0, 0.06)'
          }}>
            <div style={{ fontSize: '3rem', color: 'var(--brand-gold)', marginBottom: '1.2rem' }}>
              <i className="fas fa-wifi"></i>
            </div>
            <h3 id="connection-issue" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.8rem', color: '#1a1a1c' }}>
              Connection Issue Detected
            </h3>
            <p style={{ fontSize: '0.95rem', color: '#666', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              We're having trouble loading the catalog. If you are using an ad blocker, privacy tool, or VPN, it might be blocking our database connection.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', alignItems: 'center' }}>
              <button 
                onClick={() => window.location.reload()} 
                className="btn btn-primary"
                style={{ padding: '0.7rem 2rem', fontSize: '0.85rem', fontWeight: '600', width: '100%', maxWidth: '280px', justifyContent: 'center' }}
              >
                Reload Catalog
              </button>
              <a 
                href="https://wa.me/923164934759?text=Hello%20Stellara%20Jewellery!%20%F0%9F%91%8B%20I%20visited%20your%20website%20and%20I'm%20interested%20in%20placing%20an%20order.%20Could%20you%20please%20help%20me%20with%20your%20jewellery%20collections%2C%20pricing%2C%20and%20availability%3F%20Thank%20you!" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn-outline"
                style={{ 
                  padding: '0.7rem 2rem', 
                  fontSize: '0.85rem', 
                  fontWeight: '600', 
                  width: '100%', 
                  maxWidth: '280px', 
                  justifyContent: 'center', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  borderColor: '#25d366', 
                  color: '#25d366',
                  borderRadius: '4px',
                  border: '1px solid #25d366',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  cursor: 'pointer',
                  backgroundColor: 'transparent'
                }}
              >
                <i className="fab fa-whatsapp"></i> Chat on WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <div className="category-explorer-layout">
            
            {/* Left Column: Interactive Tree Navigation */}
            <aside className="explorer-sidebar">
              <h3 id="catalog-explorer" className="sidebar-title">Catalog Explorer</h3>
              <div className="tree-container">
                <div 
                  className={`tree-node-header root-header ${!activeNode ? 'active' : ''}`}
                  onClick={() => selectNode(null)}
                >
                  <i className="fas fa-database node-icon"></i>
                  <span className="node-name" style={{ fontWeight: 'bold' }}>All Collections</span>
                </div>
                {renderTreeNodes(treeRoots)}
              </div>
              <RecentlyViewed onOpenProduct={onOpenProduct} />
              <SidebarBestSellers items={bestSellers} />
            </aside>

            {/* Right Column: Active Category Content */}
            <div className="explorer-main">
              {/* Breadcrumb Navigation Trail */}
              <nav className="explorer-breadcrumbs">
                <span className="breadcrumb-item" onClick={() => selectNode(null)}>
                  <i className="fas fa-home" style={{ marginRight: '4px' }}></i> Collections
                </span>
                {breadcrumbs.map((crumb, idx) => (
                  <span key={crumb.id} className="breadcrumb-path">
                    <span className="breadcrumb-sep">&gt;</span>
                    <span 
                      className={`breadcrumb-item ${idx === breadcrumbs.length - 1 ? 'active' : ''}`}
                      onClick={() => selectNode(crumb)}
                    >
                      {crumb.name}
                    </span>
                  </span>
                ))}
              </nav>

              {/* Title & Description of Current Category */}
              <div className="category-info-panel">
                <h3 id="collection-selection" style={{ fontWeight: 'bold' }}>{activeNode ? activeNode.name : 'Collections Home'}</h3>
                <p>{activeNode ? activeNode.desc : 'Browse earrings, pendants and matching sets.'}</p>
              </div>

              {/* Grid content */}
              {activeContent.length === 0 ? (
                <div className="empty-category-message">
                  <i className="fas fa-folder-open empty-icon"></i>
                  <p>No subcategories or collections in this folder.</p>
                </div>
              ) : (
                <div className="grid collections-grid" id="collections-container">
                  {activeContent.map((item) => {
                    const isCategory = item.type === 'category';
                    return (
                      <div 
                        className={`collection-card fade-in-up explorer-card ${isCategory ? 'category-folder-card' : ''}`} 
                        key={item.id} 
                        onClick={() => selectNode(item)}
                      >
                        <div
                          className="img-placeholder explorer-card-img"
                          style={{
                            position: 'relative',
                            overflow: 'hidden',
                            backgroundColor: '#ffffff'
                          }}
                        >
                          {item.img ? (
                            <StoreImage slot={640}
                              src={item.img} 
                              alt={item.name} 
                              loading="lazy" 
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain',
                                padding: '1.5rem',
                                boxSizing: 'border-box'
                              }}
                            />
                          ) : (
                            <i className={`fas ${isCategory ? 'fa-folder fa-4x' : 'fa-layer-group fa-4x'}`} style={{ color: '#ccc' }}></i>
                          )}
                        </div>
                        <div className="card-content">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <i className={`fas ${isCategory ? 'fa-folder' : 'fa-layer-group'}`} style={{ color: 'var(--accent-color)' }}></i>
                            <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#646464' }}>
                              {isCategory ? 'Category' : 'Collection'}
                            </span>
                          </div>
                          <h3 id={"collection-" + slugify(item.name)} style={{ fontWeight: 'bold' }}>{item.name}</h3>
                          <p className="card-desc">{item.desc}</p>
                          <a 
                            href={isCategory ? '#' : `/collections/${slugify(item.name)}`} 
                            className="link view-products-btn" 
                            onClick={(e) => { 
                              if (isCategory) { 
                                e.preventDefault(); 
                                e.stopPropagation(); 
                                selectNode(item); 
                              } else if (onSelectCollection) {
                                e.preventDefault();
                                e.stopPropagation();
                                selectNode(item);
                              }
                            }}
                          >
                            {isCategory ? 'Open Folder' : 'View Products'} <span className="arrow-icon">&rarr;</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </section>
  );
};

export default Collections;
