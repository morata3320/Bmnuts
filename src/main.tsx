import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useLocation,
  useNavigationType,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Leaf,
  LayoutGrid,
  Menu,
  Search,
  Star,
  X,
  ZoomIn,
} from 'lucide-react';
import './style.css';
import {
  data,
  filterCatalogProducts,
  formatPriceCents,
  getCatalogCategories,
  getCategorySubcategories,
  getPublishedProducts,
  normalizeSearch,
  pickNextTagline,
  searchProducts,
  type Product,
} from './catalog';
import { contactConfig, mapsSearchUrl, type SocialChannel } from './contactConfig';
import { productFacts } from './productFacts';
import { productEducation } from './productEducation';
import {
  CombinationDetail,
  FeaturedStandCarousel,
  getCollectionProducts,
  RelatedProducts,
  ThemedCollections,
} from './components/editorial';
import { ProductPresentations } from './components/ProductPresentations';
import { getProductImagePresentation } from './data/productImagePresentation';

const categories = getCatalogCategories();
const products = getPublishedProducts();

type Favorites = ReturnType<typeof useFavorites>;

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('bm-favs') || '[]') as string[];
    } catch {
      return [];
    }
  });

  useEffect(() => localStorage.setItem('bm-favs', JSON.stringify(favorites)), [favorites]);

  return {
    favorites,
    toggle: (id: string) =>
      setFavorites((current) =>
        current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
      ),
  };
}

function SocialIcon({ id }: { id: SocialChannel['id'] }) {
  if (id === 'whatsapp') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.87 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.19 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.69.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35M12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.45 9.45 0 1 1 8.03 4.43m8.04-17.48A11.29 11.29 0 0 0 12.05.7C5.8.7.71 5.78.71 12.04c0 2 .52 3.95 1.51 5.67L.61 23.59l6.02-1.58a11.34 11.34 0 0 0 5.41 1.38h.01c6.25 0 11.34-5.09 11.34-11.34 0-3.03-1.18-5.88-3.31-8.03" /></svg>;
  }
  if (id === 'facebook') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.03 1.79-4.7 4.53-4.7 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.67 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.63 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.73 2.69 21.3.27 16.95.07 15.67.01 15.26 0 12 0m0 5.84A6.16 6.16 0 1 0 12 18.16 6.16 6.16 0 0 0 12 5.84m0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8m6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88" /></svg>;
}

export function SocialLinks({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={`bmnuts-social-list${compact ? ' bmnuts-social-list--compact' : ''}`} aria-label="Redes sociales de BM Nuts">
      {contactConfig.socials.map((channel) => {
        const content = <><span className="filled" /><SocialIcon id={channel.id} /></>;
        const style = { '--social-fill': channel.fill } as React.CSSProperties;
        return (
          <li className="bmnuts-social-item" key={channel.id}>
            <span className="bmnuts-social-tooltip" role="tooltip">{channel.tooltip}</span>
            {channel.url ? (
              <a className="bmnuts-social-link" href={channel.url} target="_blank" rel="noopener noreferrer" aria-label={`${channel.label}: enlace pendiente de confirmación`} style={style}>{content}</a>
            ) : (
              <button className="bmnuts-social-link" type="button" disabled aria-label={channel.tooltip} style={style}>{content}</button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function DownloadButton() {
  return (
    <a className="download-button" href="/downloads/frutos-secos-bmnuts.pdf" download>
      <span className="download-button__icon" aria-hidden="true">
        <Download />
      </span>
      <span>Descargar catálogo PDF</span>
    </a>
  );
}

export function FavoriteButton({ product, state }: { product: Product; state: Favorites }) {
  const selected = state.favorites.includes(product.id);
  return (
    <button
      className={`favorite-button${selected ? ' is-selected' : ''}`}
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        state.toggle(product.id);
      }}
      aria-pressed={selected}
      aria-label={selected ? `Quitar ${product.name} de favoritos` : `Añadir ${product.name} a favoritos`}
      title={selected ? 'Quitar de favoritos' : 'Añadir a favoritos'}
    >
      <Heart className="favorite-button__outline" aria-hidden="true" />
      <Heart className="favorite-button__fill" fill="currentColor" aria-hidden="true" />
      <span className="favorite-particle particle-1" />
      <span className="favorite-particle particle-2" />
      <span className="favorite-particle particle-3" />
      <span className="favorite-particle particle-4" />
    </button>
  );
}

export function HamsterLoader() {
  return (
    <div className="wheel-and-hamster" role="status" aria-label="Cargando fotografía">
      <div className="wheel" />
      <div className="hamster">
        <div className="hamster__body">
          <div className="hamster__head">
            <div className="hamster__ear" />
            <div className="hamster__eye" />
            <div className="hamster__nose" />
          </div>
          <div className="hamster__limb hamster__limb--fr" />
          <div className="hamster__limb hamster__limb--fl" />
          <div className="hamster__limb hamster__limb--br" />
          <div className="hamster__limb hamster__limb--bl" />
          <div className="hamster__tail" />
        </div>
      </div>
      <div className="spoke" />
    </div>
  );
}

function PhotoPlaceholder() {
  return (
    <div className="photo-placeholder">
      <Leaf aria-hidden="true" />
      <span>Fotografía próximamente</span>
    </div>
  );
}

export function ProductMedia({ product }: { product: Product }) {
  const [flipped, setFlipped] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const image = product.images[0];
  const hasImage = Boolean(image && !failed);
  const presentation = getProductImagePresentation(product.slug, image);

  return (
    <button
      className="product-media"
      type="button"
      data-flipped={flipped}
      onClick={() => setFlipped((current) => !current)}
      onMouseLeave={() => setFlipped(false)}
      aria-label={flipped ? `Volver a la fotografía de ${product.name}` : `Ver descripción de ${product.name}`}
      aria-pressed={flipped}
    >
      <div className="product-flip">
        <div className="product-face product-face--front">
          {hasImage ? (
            <>
              {!loaded && <HamsterLoader />}
              <img
                src={image}
                loading="lazy"
                decoding="async"
                alt={product.imageAlt || `Fotografía de ${product.name}`}
                style={{
                  objectPosition: presentation.objectPosition,
                  padding: presentation.framePadding,
                  transform: `scale(${presentation.scale})`,
                }}
                onLoad={() => setLoaded(true)}
                onError={() => setFailed(true)}
              />
            </>
          ) : (
            <PhotoPlaceholder />
          )}
        </div>
        <div className="product-face product-face--back">
          <span className="product-back-label">Conoce el producto</span>
          <h4>{product.name}</h4>
          <p>{product.shortDescription}</p>
        </div>
      </div>
    </button>
  );
}

export function ProductCard({
  product,
  favorites,
}: {
  product: Product;
  favorites: Favorites;
}) {
  const variantPrices = (product.variants ?? [])
    .map((variant) => variant.approvedPriceCents)
    .filter((price): price is number => typeof price === 'number');
  const prices = product.approvedPriceCents === null || product.approvedPriceCents === undefined
    ? variantPrices
    : [product.approvedPriceCents];
  const lowestPrice = prices.length > 0 ? Math.min(...prices) : null;
  const isSingleBulk = product.saleMode === 'bulk' && product.approvedPriceCents !== null && product.approvedPriceCents !== undefined;
  const isRestricted = product.saleMode === 'restricted' && product.approvedPriceCents !== null && product.approvedPriceCents !== undefined;
  const restrictedStartingPrice = isRestricted && lowestPrice !== null && lowestPrice / 2 >= 100
    ? Math.round(lowestPrice / 2)
    : lowestPrice;
  return (
    <article className="product-card">
      <div className="product-card__media-shell">
        <ProductMedia product={product} />
        <FavoriteButton product={product} state={favorites} />
      </div>
      <div className="product-card__content">
        <small>{product.subcategory}</small>
        <h3>{product.name}</h3>
        {product.variants && product.variants.length > 1 && (
          <small className="product-variant-count">{product.variants.length} presentaciones</small>
        )}
        <div className="product-actions">
          <div className="product-card-price">
            {lowestPrice === null ? (
              <strong>Precio por confirmar</strong>
            ) : isSingleBulk ? (
              <><strong>{formatPriceCents(lowestPrice)} / libra</strong><small>Venta a granel desde $1</small></>
            ) : isRestricted ? (
              <><strong>Desde {formatPriceCents(restrictedStartingPrice ?? lowestPrice)}</strong><small>Precio por libra: {formatPriceCents(lowestPrice)}</small></>
            ) : (
              <><strong>{prices.length > 1 ? `Desde ${formatPriceCents(lowestPrice)}` : formatPriceCents(lowestPrice)}</strong><small>{prices.length > 1 ? 'Precios según presentación' : product.pricePresentationLabel || product.unit || 'Presentación fija'}</small></>
            )}
          </div>
          <Link className="more-link" to={`/producto/${product.slug}`}>
            Ver más <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({
  items,
  favorites,
}: {
  items: Product[];
  favorites: Favorites;
}) {
  if (items.length === 0) {
    return <p className="empty-state">No encontramos productos con esos criterios.</p>;
  }
  return (
    <div className="product-grid">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} favorites={favorites} />
      ))}
    </div>
  );
}

export function ContactModal({
  open,
  close,
  product,
}: {
  open: boolean;
  close: () => void;
  product?: string;
}) {
  const closeButton = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus.current?.focus();
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onMouseDown={close}>
      <section
        className="contact-modal"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-title"
      >
        <button ref={closeButton} className="modal-close" type="button" onClick={close} aria-label="Cerrar">
          <X />
        </button>
        <span className="eyebrow">Canales de contacto</span>
        <h2 id="contact-title">{product ? `Consulta sobre ${product}` : 'Contáctanos'}</h2>
        <p>Estos son los canales compartidos por BM Nuts. Los que aún no tienen un vínculo confirmado se muestran deshabilitados.</p>
        <SocialLinks />
        <Link className="contact-locations-link" to="/contacto" onClick={close}>Ver direcciones de matriz y sucursal</Link>
      </section>
    </div>
  );
}

export function Header() {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const mainNav = useRef<HTMLElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    mainNav.current?.querySelector('a')?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuTrigger.current?.focus();
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !mainNav.current?.contains(event.target) && !menuTrigger.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', outside);
    };
  }, [menuOpen]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled((previous) => window.scrollY > (previous ? 20 : 36));
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', scroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const results = useMemo(() => searchProducts(products, query).slice(0, 6), [query]);
  const [tagline] = useState(() => {
    const previous = sessionStorage.getItem('bm-last-tagline');
    const next = pickNextTagline(data.brand.taglines, previous);
    sessionStorage.setItem('bm-last-tagline', next);
    return next;
  });

  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
  }, [location.key]);

  useEffect(() => {
    if (!searchOpen) return;
    inputRef.current?.focus();
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !searchRef.current?.contains(event.target)) setSearchOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setSearchOpen(false);
      searchToggle.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [searchOpen]);

  const submitSearch = () => {
    const value = query.trim();
    navigate(value ? `/catalogo?q=${encodeURIComponent(value)}` : '/catalogo');
    setSearchOpen(false);
  };

  return (
    <header className="site-header" data-scrolled={scrolled} data-panel-open={menuOpen || searchOpen}>
      <div className="top-scroll-blur" aria-hidden="true">
        {[10, 5, 2].map((radius) => <span key={radius} style={{ backdropFilter: `blur(${radius}px)`, WebkitBackdropFilter: `blur(${radius}px)` }} />)}
      </div>
      <div className="header-brand-row">
        <Link className="brand-mark" to="/" aria-label="BM Nuts - Inicio">
          <img src={data.brand.logo} alt="Logo de BM Nuts" />
        </Link>
        <div className="brand-copy">
          <Link to="/">BM Nuts</Link>
          <p>{tagline}</p>
        </div>
        <div className="header-socials"><SocialLinks compact /></div>
        <button
          className="menu-button"
          ref={menuTrigger}
          type="button"
          onClick={() => { setMenuOpen((current) => !current); setSearchOpen(false); }}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
      <div className="header-nav-band">
      <div className="header-nav-row">
        <nav ref={mainNav} className={menuOpen ? 'is-open' : ''} aria-label="Navegación principal">
          {[
            ['/', 'Inicio'],
            ['/catalogo', 'Catálogo'],
            ['/nosotros', 'Quiénes somos'],
            ['/contacto', 'Contacto'],
          ].map(([href, label]) => (
            <NavLink key={href} to={href} onClick={() => setMenuOpen(false)}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="site-search" ref={searchRef}>
        <button ref={searchToggle} className="search-toggle" type="button" aria-label={searchOpen ? 'Cerrar búsqueda' : 'Abrir búsqueda'} aria-expanded={searchOpen} aria-controls="site-search-panel" onClick={() => {
          setSearchOpen((open) => !open);
          setMenuOpen(false);
        }}>{searchOpen ? <X /> : <Search />}</button>
        <form
          id="site-search-panel"
          className="site-search-panel"
          hidden={!searchOpen}
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            submitSearch();
          }}
        >
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar productos"
            placeholder="Buscar productos"
          />
          {query && (
            <button className="search-clear" type="button" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">
              <X />
            </button>
          )}
          {searchOpen && query && (
            <div className="search-results" aria-live="polite">
              {results.length ? (
                results.map((product) => (
                  <Link key={product.id} to={`/producto/${product.slug}`} onClick={() => setSearchOpen(false)}>
                    <span>{product.name}</span>
                    <small>{product.subcategory}</small>
                  </Link>
                ))
              ) : (
                <p>No encontramos productos para “{query}”.</p>
              )}
              <button type="submit">Ver resultados en el catálogo</button>
            </div>
          )}
        </form>
        </div>
      </div>
      </div>
    </header>
  );
}


export const getCarouselEdgeState = (scrollLeft: number, scrollWidth: number, clientWidth: number, tolerance = 4) => {
  const maxScroll = Math.max(0, scrollWidth - clientWidth);
  if (maxScroll <= tolerance) return { left: false, right: false };
  return {
    left: scrollLeft > tolerance,
    right: maxScroll - scrollLeft > tolerance,
  };
};

function FeaturedProductsCarousel({ favorites, onContact }: { favorites: Favorites; onContact: (product?: string) => void }) {
  void onContact;
  const track = useRef<HTMLDivElement>(null);
  const animationFrame = useRef<number | null>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const featured = products.filter((product) => product.featured).slice(0, 6);

  const updateEdges = () => {
    const element = track.current;
    if (!element) return;
    const next = getCarouselEdgeState(element.scrollLeft, element.scrollWidth, element.clientWidth);
    setEdges((current) => current.left === next.left && current.right === next.right ? current : next);
  };

  const scheduleEdgeUpdate = () => {
    if (animationFrame.current !== null) return;
    animationFrame.current = window.requestAnimationFrame(() => {
      animationFrame.current = null;
      updateEdges();
    });
  };

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    updateEdges();
    const observer = new ResizeObserver(scheduleEdgeUpdate);
    observer.observe(element);
    element.addEventListener('scroll', scheduleEdgeUpdate, { passive: true });
    window.addEventListener('resize', scheduleEdgeUpdate, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', scheduleEdgeUpdate);
      window.removeEventListener('resize', scheduleEdgeUpdate);
      if (animationFrame.current !== null) window.cancelAnimationFrame(animationFrame.current);
    };
  }, []);

  const scroll = (direction: number) => {
    const element = track.current;
    if (!element) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({ left: direction * element.clientWidth * 0.82, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="featured-carousel">
      <div className="featured-carousel__controls" aria-label="Controles de selección editorial">
        <button type="button" onClick={() => scroll(-1)} disabled={!edges.left} aria-label="Ver productos anteriores"><ChevronLeft /></button>
        <button type="button" onClick={() => scroll(1)} disabled={!edges.right} aria-label="Ver productos siguientes"><ChevronRight /></button>
      </div>
      <div className="featured-carousel__shell">
        <div className="featured-carousel__track" ref={track} tabIndex={0} aria-label="Selección editorial de productos">
          {featured.map((product) => <ProductCard key={product.id} product={product} favorites={favorites} />)}
        </div>
      </div>
    </div>
  );
}

function Home({ favorites, onContact }: { favorites: Favorites; onContact: (product?: string) => void }) {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Catálogo informativo</span>
          <h1>Sabores naturales para cada momento</h1>
          <p>Frutos secos, frutas deshidratadas, especias, semillas y más.</p>
          <div className="hero-actions">
            <Link className="primary-button" to="/catalogo">Explorar catálogo</Link>
            <DownloadButton />
          </div>
        </div>
        <figure className="hero-gallery">
          <img src="/images/editorial/refresh/hero-bm-nuts.webp" alt="Frutos secos, avena, frutas deshidratadas y especias sobre madera y lino verde" fetchPriority="high" />
        </figure>
      </section>

      <ThemedCollections />

      <FeaturedStandCarousel onContact={onContact} />

      <section className="featured-section">
        <div className="section-shell">
          <h2>Selección editorial</h2>
          <FeaturedProductsCarousel favorites={favorites} onContact={onContact} />
        </div>
      </section>
    </main>
  );
}

const subcategoriesByFamily = new Map(categories.map((category) => {
  const items = getCategorySubcategories(products, category.id);
  return [category.id, items.length === 1 && normalizeSearch(items[0]) === normalizeSearch(category.name) ? [] : items] as const;
}));

function FilterChip({ label, onRemove, collection = false }: { label: string; onRemove: () => void; collection?: boolean }) {
  return <button type="button" className={collection ? 'catalog-filter-chip collection-filter-chip' : 'catalog-filter-chip'} aria-pressed="true"
    aria-label={`Quitar ${collection ? 'colección ' : ''}${label}`} onClick={onRemove}>{label}<X aria-hidden="true" /></button>;
}

export function CatalogPage({ favorites, onContact }: { favorites: Favorites; onContact: (product?: string) => void }) {
  void onContact;
  const { categoria } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expandedFamily, setExpandedFamily] = useState<string | null>(null);
  const filterRoot = useRef<HTMLDivElement>(null);
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const closeFilters = () => {
    setFiltersOpen(false);
    filterTrigger.current?.focus();
  };
  const selectedCollection = getCollectionProducts(searchParams.get('coleccion'));
  const currentCategory = categories.find((category) => category.id === categoria);
  const selectedSubcategory = currentCategory ? searchParams.get('subcategoria') : null;
  const routeQuery = searchParams.get('q') || '';
  useEffect(() => setQuery(routeQuery), [routeQuery]);

  useEffect(() => {
    if (!filtersOpen) return;
    const panel = filterRoot.current?.querySelector<HTMLElement>('.catalog-filters');
    const mobile = window.matchMedia?.('(max-width: 767px)').matches;
    const previousOverflow = document.body.style.overflow;
    if (panel) {
      panel.scrollTop = 0;
      panel.querySelector('button')?.focus({ preventScroll: true });
    }
    if (mobile) document.body.style.overflow = 'hidden';
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Element && (!filterRoot.current?.contains(event.target) || event.target.matches('.catalog-filter-scrim'))) closeFilters();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeFilters();
      if (event.key !== 'Tab' || !mobile || !panel) return;
      const buttons = [...panel.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
        .filter((button) => !button.closest('[hidden]'));
      const first = buttons[0];
      const last = buttons.at(-1);
      if (!panel.contains(document.activeElement) || document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', handleKey);
      if (mobile) document.body.style.overflow = previousOverflow;
    };
  }, [filtersOpen]);

  const visibleProducts = useMemo(
    () =>
      filterCatalogProducts(products, {
        query,
        categoryId: currentCategory?.id,
        subcategory: selectedSubcategory,
        onlyFavorites,
        favoriteIds: favorites.favorites,
        collectionIds: selectedCollection?.ids,
      }),
    [query, currentCategory?.id, selectedSubcategory, onlyFavorites, favorites.favorites, selectedCollection],
  );

  const selectCategory = (categoryId: string | null) => {
    const next = new URLSearchParams(searchParams);
    next.delete('subcategoria');
    const nextCategoryId = categoryId && currentCategory?.id === categoryId ? null : categoryId;
    navigate({ pathname: nextCategoryId ? `/catalogo/${nextCategoryId}` : '/catalogo', search: next.toString() });
  };

  const removeParam = (param: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete(param);
    setSearchParams(next);
  };

  const selectSubcategory = (subcategory: string | null, family = currentCategory?.id) => {
    const next = new URLSearchParams(searchParams);
    if (subcategory && (family !== currentCategory?.id || selectedSubcategory !== subcategory)) next.set('subcategoria', subcategory);
    else next.delete('subcategoria');
    if (family && family !== currentCategory?.id) navigate({ pathname: `/catalogo/${family}`, search: next.toString() });
    else setSearchParams(next);
  };

  const hasActiveFilters = Boolean(currentCategory || selectedSubcategory || selectedCollection || query || onlyFavorites);

  return (
    <main className="catalog-page section-shell">
      <span className="eyebrow">Catálogo BM Nuts</span>
      <h1>{selectedCollection?.collection.titulo || currentCategory?.name || 'Todos los productos'}</h1>
      <p className="page-intro">Explora el catálogo informativo y conoce cada producto antes de contactarnos.</p>
      <div className="catalog-toolbar">
        <div className="catalog-category-control" ref={filterRoot}>
          <button ref={filterTrigger} className="catalog-filter-toggle" type="button" aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
            <LayoutGrid aria-hidden="true" /> Categorías <ChevronDown aria-hidden="true" />
          </button>
          <div className="catalog-filter-scrim" aria-hidden="true" data-open={filtersOpen} />
          <section id="catalog-filters" className="catalog-filters" data-open={filtersOpen} inert={!filtersOpen} aria-label="Categorías y subcategorías">
            <div className="catalog-filter-heading">
              <strong>Categorías</strong>
              <button type="button" aria-label="Cerrar categorías" onClick={closeFilters}><X aria-hidden="true" /></button>
            </div>
            <button type="button" aria-pressed={!currentCategory} onClick={() => { selectCategory(null); closeFilters(); }}>
              <LayoutGrid aria-hidden="true" /> Todos los productos
            </button>
            {[false, true].map((complementary) => (
              <div key={String(complementary)} className="catalog-filter-group">
                <strong>{complementary ? 'Más productos' : 'Familias principales'}</strong>
                {categories.filter((category) => Boolean(category.isComplementary) === complementary).map((category) => {
                  const active = currentCategory?.id === category.id;
                  const children = subcategoriesByFamily.get(category.id) ?? [];
                  const expanded = (expandedFamily ?? currentCategory?.id) === category.id;
                  return (
                    <div key={category.id}>
                      <div className="catalog-family">
                        <button type="button" disabled={category.isComingSoon} aria-pressed={active} onClick={() => {
                          selectCategory(category.id);
                          setExpandedFamily(category.id);
                        }}>
                          <Leaf aria-hidden="true" /> {category.name}{category.isComingSoon && <small>Próximamente</small>}
                        </button>
                        {children.length > 0 && !category.isComingSoon && (
                          <button type="button" className="catalog-family-expand" aria-expanded={expanded} aria-controls={`family-${category.id}`} aria-label={`Subcategorías de ${category.name}`} onClick={() => setExpandedFamily(expanded ? '' : category.id)}>
                            <ChevronDown aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      {children.length > 0 && (
                        <div className="catalog-subcategories" id={`family-${category.id}`} hidden={!expanded}>
                          {children.map((subcategory) => (
                            <button key={subcategory} type="button" aria-pressed={active && selectedSubcategory === subcategory} onClick={() => selectSubcategory(subcategory, category.id)}>{subcategory}</button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </section>
        </div>
        <label className="catalog-search">
          <Search aria-hidden="true" />
          <span className="sr-only">Buscar en el catálogo</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar productos…" />
        </label>
        <button className="favorite-filter" type="button" aria-label="Solo favoritos" aria-pressed={onlyFavorites} onClick={() => setOnlyFavorites(!onlyFavorites)}><Heart aria-hidden="true" /></button>
      </div>
      <div className="catalog-filter-summary">
        <div className="catalog-active-filters">
          {currentCategory && <FilterChip label={currentCategory.name} onRemove={() => selectCategory(null)} />}
          {selectedSubcategory && <FilterChip label={selectedSubcategory} onRemove={() => selectSubcategory(null)} />}
          {selectedCollection && <FilterChip label={selectedCollection.collection.titulo} collection onRemove={() => removeParam('coleccion')} />}
          {query.trim() && <FilterChip label={query.trim()} onRemove={() => { setQuery(''); removeParam('q'); }} />}
          {onlyFavorites && <FilterChip label="Solo favoritos" onRemove={() => setOnlyFavorites(false)} />}
          {hasActiveFilters && <button className="clear-filters" type="button" onClick={() => {
            setQuery('');
            setOnlyFavorites(false);
            navigate('/catalogo');
          }}>Limpiar filtros</button>}
        </div>
        <span className="result-count" aria-live="polite">{visibleProducts.length} resultados</span>
      </div>
      <ProductGrid items={visibleProducts} favorites={favorites} />
    </main>
  );
}

function Rating({ slug }: { slug: string }) {
  const storageKey = `bm-rate-${slug}`;
  const [value, setValue] = useState(() => Number(localStorage.getItem(storageKey) || 0));
  return (
    <div className="product-rating">
      <h3>Tu interés en este producto</h3>
      <p>Esta puntuación es privada y se guarda solo en este dispositivo.</p>
      <div role="radiogroup" aria-label="Tu interés en este producto">
        {[1, 2, 3, 4, 5].map((number) => (
          <button
            key={number}
            type="button"
            role="radio"
            aria-checked={value === number}
            aria-label={`${number} de 5`}
            onClick={() => {
              const next = value === number ? 0 : number;
              setValue(next);
              localStorage.setItem(storageKey, String(next));
            }}
          >
            <Star fill={number <= value ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProductPage({ favorites, onContact }: { favorites: Favorites; onContact: (product?: string) => void }) {
  const { slug = '' } = useParams();
  const product = products.find((item) => item.slug === slug);
  if (!product) return <main className="section-shell not-found"><h1>Producto no encontrado</h1></main>;
  return <ProductDetail key={product.id} product={product} favorites={favorites} onContact={onContact} />;
}

function ProductDetail({ product, favorites, onContact }: { product: Product; favorites: Favorites; onContact: (product?: string) => void }) {
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [showIdeas, setShowIdeas] = useState(false);
  const fact = productFacts[product.id];
  const education = productEducation[product.id];
  const image = failed ? undefined : product.images[0];
  const imagePresentation = getProductImagePresentation(product.slug, image);
  useEffect(() => {
    if (!zoomed) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomed(false);
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [zoomed]);

  return (
    <main className="product-page section-shell">
      <div className="product-detail-visual">
        <div className="product-detail-media">
          {image ? (
            <img
              src={image}
              onError={() => setFailed(true)}
              decoding="async"
              alt={product.imageAlt || product.name}
              style={{
                objectPosition: imagePresentation?.objectPosition,
                padding: imagePresentation?.framePadding,
                transform: `scale(${imagePresentation?.scale ?? 1})`,
              }}
            />
          ) : (
            <PhotoPlaceholder />
          )}
          {image && (
            <button type="button" onClick={() => setZoomed(true)}><ZoomIn /> Ampliar</button>
          )}
        </div>
        <ProductPresentations product={product} />
      </div>
      <article className="product-detail-copy">
        <div className="product-intro">
        <span className="eyebrow">{product.subcategory}</span>
        <h1>{product.name}</h1>
        <p className="detail-description">{product.shortDescription}</p>
        </div>
        <div className="detail-actions">
          <FavoriteButton product={product} state={favorites} />
          <button className="contact-open-button" type="button" onClick={() => onContact(product.name)}>Contáctanos</button>
        </div>
      <section className="product-more" aria-label="Más información del producto">
        {education?.advertencias?.map((warning) => <p className="nutrition-warning" key={warning}>{warning}</p>)}
        {(product.longDescription || product.traditionalUses.length > 0) && (
          <details>
            <summary>Descripción y usos</summary>
            {product.longDescription && <p>{product.longDescription}</p>}
            {product.traditionalUses.length > 0 && (
              <div className="ideas-panel">
                <button type="button" aria-expanded={showIdeas} onClick={() => setShowIdeas((current) => !current)}>
                  <Bell aria-hidden="true" /> {showIdeas ? 'Ocultar ideas de uso' : 'Ver ideas de uso'}
                </button>
                {showIdeas && <ul>{product.traditionalUses.map((idea) => <li key={idea}>{idea}</li>)}</ul>}
              </div>
            )}
          </details>
        )}
        {product.variants && product.variants.length > 1 && (
          <details className="product-variants">
            <summary>Presentaciones de esta familia</summary>
            <ul>
              {product.variants.map((variant) => (
                <li key={variant.id}>
                  <span>{variant.name}</span>
                  {variant.presentation && <small>{variant.presentation}</small>}
                </li>
              ))}
            </ul>
            <p>Consulta la presentación vigente en el local. Este catálogo no confirma stock en tiempo real.</p>
          </details>
        )}
        {education?.propiedades.length ? (
          <details className="nutrition-block">
            <summary>Propiedades nutricionales</summary>
            <ul>{education.propiedades.map((property) => <li key={property}>{property}</li>)}</ul>
          </details>
        ) : null}
        {education?.beneficiosDeNutrientes.length ? (
          <details className="nutrition-block nutrition-block--benefits">
            <summary>Beneficios de sus nutrientes</summary>
            <ul>{education.beneficiosDeNutrientes.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul>
            {education.fuentes.length > 0 && (
            <details className="nutrition-sources">
              <summary>Fuentes de información</summary>
              <ul>{education.fuentes.map((source, index) => <li key={source}><a href={source} target="_blank" rel="noopener noreferrer">Fuente {index + 1}</a></li>)}</ul>
            </details>
            )}
          </details>
        ) : null}
        {fact && (
          <details><summary>¿Sabías que?</summary><p>{fact}</p></details>
        )}
        <RelatedProducts productId={product.id} />
        <Rating key={product.id} slug={product.slug} />
      </section>
      </article>
      {zoomed && image && (
        <div className="modal-overlay image-zoom" onClick={() => setZoomed(false)}>
          <button type="button" onClick={() => setZoomed(false)} aria-label="Cerrar imagen"><X /></button>
          <img src={image} alt={product.imageAlt || product.name} />
        </div>
      )}
    </main>
  );
}

function AboutPage() {
  return (
    <main className="about-page section-shell">
      <div className="about-copy">
        <span className="eyebrow">Quiénes somos</span>
        <h1>BM Nuts</h1>
        <p>En BM Nuts nos gusta atender de cerca. Reunimos frutos secos, frutas deshidratadas, especias, semillas, cereales y hierbas para acompañarte en tus recetas y en tu día a día. Queremos que encuentres lo que buscas, conozcas nuestros productos y recibas una atención amable y clara.</p>
        <p>Visítanos en nuestra matriz al norte de Quito o en la sucursal de Conocoto. Estaremos encantados de ayudarte a descubrir nuevos sabores.</p>
        <Link className="primary-button" to="/contacto">Conoce nuestros locales <ArrowRight aria-hidden="true" /></Link>
      </div>
      <figure className="about-photo">
        <img src="/images/local-bmnuts.webp" alt="Fachada y entrada del local BM Nuts" />
      </figure>
      <ul className="about-values">
        <li>Variedad de productos</li>
        <li>Atención cercana</li>
        <li>Venta a granel</li>
      </ul>
    </main>
  );
}

function CombinationPage({ onContact }: { onContact: (product?: string) => void }) {
  const { id = '' } = useParams();
  return <CombinationDetail itemId={id} onContact={onContact} />;
}

export function ContactPage() {
  return (
    <main className="contact-page section-shell">
      <div className="contact-page__intro">
        <span className="eyebrow">Hablemos</span>
        <h1>Contacto</h1>
        <p>Encuentra la sede que te resulte más cercana o consulta los canales sociales disponibles.</p>
        <SocialLinks />
      </div>
      <div className="location-grid">
        {contactConfig.locations.map((location) => (
          <article className="location-card" key={location.id}>
            <span>{location.title}</span>
            <h2>{location.area}</h2>
            <address>{location.address}</address>
            <p>{location.description}</p>
            <a href={mapsSearchUrl(location.address)} target="_blank" rel="noopener noreferrer">Buscar en Google Maps <ArrowRight aria-hidden="true" /></a>
          </article>
        ))}
      </div>
    </main>
  );
}

export function Footer({ reopenNotice }: { reopenNotice: () => void }) {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <section className="footer-brand">
          <img src={data.brand.logo} alt="Logo de BM Nuts" />
          <div><h2>BM Nuts</h2><p>Productos que te encantan, atención que te hace volver.</p></div>
        </section>
        <section>
          <h3>Navegación</h3>
          <Link to="/">Inicio</Link>
          <Link to="/catalogo">Catálogo</Link>
          <Link to="/nosotros">Quiénes somos</Link>
          <Link to="/contacto">Contacto</Link>
        </section>
        <section>
          <h3>Categorías</h3>
          {categories.map((category) =>
            category.isComingSoon ? <span key={category.id}>{category.name} · Próximamente</span> :
              <Link key={category.id} to={`/catalogo/${category.id}`}>{category.name}</Link>,
          )}
        </section>
        <section className="footer-contact">
          <h3>Contacto y catálogo</h3>
          <Link to="/contacto">WhatsApp, Facebook e Instagram</Link>
          <a className="footer-pdf-link" href="/downloads/frutos-secos-bmnuts.pdf" download>Descargar catálogo PDF</a>
          <button type="button" className="text-button" onClick={reopenNotice}>Preferencias locales</button>
        </section>
      </div>
      <div className="footer-bottom">
        <span>© 2026 BM Nuts</span>
        <span>Información de contacto y precios pendiente de confirmación.</span>
      </div>
    </footer>
  );
}

function LocalNotice({ close }: { close: () => void }) {
  return (
    <aside className="local-notice" role="dialog" aria-label="Preferencias locales">
      <button type="button" className="notice-close" onClick={close} aria-label="Cerrar"><X /></button>
      <Leaf aria-hidden="true" />
      <h3>Preferencias en este dispositivo</h3>
      <p>Los favoritos y tu interés en productos se guardan localmente. No usamos este aviso para afirmar analítica o seguimiento.</p>
      <button type="button" className="primary-button" onClick={close}>Entendido</button>
    </aside>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 350);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <button
      className={`back-to-top${visible ? ' is-visible' : ''}`}
      type="button"
      aria-label="Volver arriba"
      title="Volver arriba"
      tabIndex={visible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
    >
      <ArrowUp aria-hidden="true" />
      <span>Volver arriba</span>
    </button>
  );
}

function RouteScroll() {
  const { pathname, key } = useLocation();
  const action = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const previous = useRef(pathname);
  useEffect(() => {
    const previousMode = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = previousMode; };
  }, []);
  useLayoutEffect(() => {
    const oldPath = previous.current;
    previous.current = pathname;
    const sameCatalog = oldPath.startsWith('/catalogo') && pathname.startsWith('/catalogo');
    if (!sameCatalog || action === 'POP' && positions.current.has(key)) {
      window.scrollTo({ top: action === 'POP' ? positions.current.get(key) ?? 0 : 0, behavior: 'instant' });
    }
    const save = () => positions.current.set(key, window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    save();
    return () => window.removeEventListener('scroll', save);
  }, [action, key, pathname]);
  return null;
}

function App() {
  const favorites = useFavorites();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string>();
  const [noticeOpen, setNoticeOpen] = useState(() => localStorage.getItem('bm-notice') !== '1');
  const openContact = (product?: string) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };
  const closeNotice = () => {
    localStorage.setItem('bm-notice', '1');
    setNoticeOpen(false);
  };

  return (
    <>
      <RouteScroll />
      <Header />
      <Routes>
        <Route path="/" element={<Home favorites={favorites} onContact={openContact} />} />
        <Route path="/catalogo" element={<CatalogPage favorites={favorites} onContact={openContact} />} />
        <Route path="/catalogo/:categoria" element={<CatalogPage favorites={favorites} onContact={openContact} />} />
        <Route path="/producto/:slug" element={<ProductPage favorites={favorites} onContact={openContact} />} />
        <Route path="/combinacion/:id" element={<CombinationPage onContact={openContact} />} />
        <Route path="/nosotros" element={<AboutPage />} />
        <Route path="/contacto" element={<ContactPage />} />
        <Route path="*" element={<main className="section-shell not-found"><h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link></main>} />
      </Routes>
      <Footer reopenNotice={() => setNoticeOpen(true)} />
      <BackToTop />
      <ContactModal open={modalOpen} close={() => setModalOpen(false)} product={selectedProduct} />
      {noticeOpen && <LocalNotice close={closeNotice} />}
    </>
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  );
}
