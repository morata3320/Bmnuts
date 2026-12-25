import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Leaf, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPublishedProducts, type Product } from '../catalog';
import { visibleCollections } from '../data/collections';
import { preparationIdeas, relatedProductIds } from '../data/recipes';
import { isStandItemActive, standItems, type StandItem } from '../data/stand';
import { getProductImagePresentation } from '../data/productImagePresentation';

const products = getPublishedProducts();
const productById = new Map(products.map((product) => [product.id, product]));
const standEditorial: Record<string, [string, string]> = {
  'desayuno-cremoso': ['stand-desayuno-cremoso', 'Avena con almendras, linaza y fruta deshidratada'],
  'crunch-para-yogur': ['stand-crunch-yogur', 'Yogur con almendras laminadas, pasa rubia y linaza molida'],
  'pausa-dulce-crujiente': ['stand-pausa-dulce', 'Maní tostado, nueces y frutas deshidratadas en cuencos'],
  'esenciales-de-cocina': ['stand-esenciales-cocina', 'Cuatro condimentos molidos en cuencos'],
  'para-compartir': ['stand-para-compartir', 'Snacks salados en cuencos separados'],
};

function ProductThumb({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  const src = product.images[0];
  const profile = getProductImagePresentation(product.slug, src);
  return src && !failed ? (
    <img src={src} alt={product.imageAlt || product.name} loading="lazy" decoding="async" onError={() => setFailed(true)}
      style={{ objectPosition: profile.objectPosition, transform: `scale(${profile.scale})` }} />
  ) : (
    <span className="editorial-placeholder" aria-label={`Fotografía pendiente de ${product.name}`}>
      <Leaf aria-hidden="true" />
    </span>
  );
}

export function CollectionMedia({ title, products, image, imageAlt }: { title: string; products: Product[]; image: string; imageAlt: string }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      className="collection-media"
      type="button"
      data-flipped={flipped}
      aria-label={flipped ? `Volver a la fotografía de ${title}` : `Ver productos para ${title}`}
      aria-pressed={flipped}
      onClick={() => setFlipped((current) => !current)}
      onMouseLeave={() => setFlipped(false)}
    >
      <div className="collection-media__flip">
        <div className="collection-media__face collection-media__face--front collection-card__editorial-image">
          <img src={image} alt={imageAlt} loading="lazy" width="1448" height="1086" />
        </div>
        <div className="collection-media__face collection-media__face--back">
          <span>Puedes combinar</span>
          <div aria-label={`Productos de ${title}`}>
            {products.slice(0, 5).map((product) => <small key={product.id}>{product.name}</small>)}
          </div>
        </div>
      </div>
    </button>
  );
}

export function ThemedCollections() {
  return (
    <section className="collections-section" aria-labelledby="collections-title">
      <div className="section-shell">
      <div className="editorial-heading">
        <div>
          <span className="eyebrow">Colecciones temáticas</span>
          <h2 id="collections-title">Descubre BM Nuts a tu manera</h2>
        </div>
      </div>
      <div className="collections-track" aria-label="Colecciones de productos">
        {visibleCollections.map((collection) => {
          const collectionProducts = collection.productIds.map((id) => productById.get(id)).filter(Boolean) as Product[];
          return (
            <article className={`collection-card collection-card--${collection.id}`} key={collection.id}>
              <CollectionMedia
                title={collection.titulo}
                products={collectionProducts}
                image={collection.image}
                imageAlt={collection.imageAlt}
              />
              <div className="collection-card__copy">
                <h3>{collection.titulo}</h3>
                <p>{collection.descripcion}</p>
                {collection.id === 'desayunos' && <small>El yogur griego puede ser un complemento para esta idea.</small>}
                <Link to={`/catalogo?coleccion=${collection.id}`}>Explorar productos <ArrowRight aria-hidden="true" /></Link>
              </div>
            </article>
          );
        })}
      </div>
      <Link className="catalog-complete-link" to="/catalogo">Ver catálogo completo <ArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export function FeaturedStandCarousel({ onContact, slides = getStandSlides() }: { onContact: (product?: string) => void; slides?: StandItem[] }) {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const root = useRef<HTMLElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const index = Math.min(active, Math.max(0, slides.length - 1));

  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [slides.length]);

  useEffect(() => {
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(motion?.matches ?? false);
    const updateVisibility = () => setPageVisible(!document.hidden);
    motion?.addEventListener?.('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      motion?.removeEventListener?.('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (slides.length < 2 || !visible || !pageVisible || reducedMotion || paused || hovered || focused) return;
    const timer = window.setTimeout(() => {
      setActive((index + 1) % slides.length);
      setSelected(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [index, slides.length, visible, pageVisible, reducedMotion, paused, hovered, focused]);

  const goTo = (next: number) => {
    if (slides.length < 2) return;
    setPaused(true);
    setSelected(null);
    setActive((next + slides.length) % slides.length);
  };
  const move = (direction: number) => goTo(index + direction);
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.currentTarget !== event.target || slides.length < 2) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
    if (event.key === 'Home') { event.preventDefault(); goTo(0); }
    if (event.key === 'End') { event.preventDefault(); goTo(slides.length - 1); }
  };
  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStart.current === null) return;
    const touch = event.changedTouches[0];
    const distance = touch.clientX - touchStart.current.x;
    if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(touch.clientY - touchStart.current.y)) move(distance > 0 ? -1 : 1);
    touchStart.current = null;
  };

  if (slides.length === 0) return null;
  const item = slides[index];
  const itemProducts = item.productIds.map((id) => productById.get(id)).filter(Boolean) as Product[];
  const selectedProduct = itemProducts.find((product) => product.id === selected);
  const editorial = standEditorial[item.id];
  const hasInformationalRoute = Boolean(item.recipeId || itemProducts.length > 0);
  const standTag = item.id === 'colada-morada'
    ? 'Tradición de temporada'
    : item.tipo === 'novedad'
      ? 'Novedad'
      : item.tipo === 'promocion'
        ? 'Afiche del negocio'
        : 'Combinación sugerida';

  return (
    <section
      className="stand-section"
      ref={root}
      aria-labelledby="stand-title"
      aria-roledescription="carrusel"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
      onTouchCancel={() => { touchStart.current = null; }}
      onTouchEnd={onTouchEnd}
    >
      <div className="section-shell">
        <div className="editorial-heading stand-heading">
          <div>
            <span className="eyebrow eyebrow--light">Ideas para descubrir</span>
            <h2 id="stand-title">El stand de BM Nuts</h2>
            <p>Novedades, combinaciones e ideas para disfrutar nuestros productos</p>
          </div>
          {slides.length > 1 && <div className="carousel-arrows carousel-arrows--light">
            <button className="stand-play" type="button" disabled={reducedMotion} onClick={() => setPaused((value) => !value)}>{paused ? 'Reproducir' : 'Pausar'}</button>
            <button type="button" onClick={() => move(-1)} aria-label="Ver diapositiva anterior"><ChevronLeft /></button>
            <button type="button" onClick={() => move(1)} aria-label="Ver diapositiva siguiente"><ChevronRight /></button>
          </div>}
        </div>
        <article key={item.id} className={`stand-slide stand-slide--${item.tipo}`} aria-label={`${index + 1} de ${slides.length}: ${item.titulo}`}>
          <div className={`stand-slide__media${item.image ? ' stand-slide__media--flyer' : ''}`}>
            {item.image ? <img src={item.image} alt={item.imageAlt || item.titulo} decoding="async" />
              : (
                <figure className="stand-composition" aria-live="polite">
                  {selectedProduct?.images[0]
                    ? <span className="stand-thumb"><ProductThumb key={selectedProduct.id} product={selectedProduct} /></span>
                    : editorial && <img src={`/images/editorial/refresh/${editorial[0]}.webp`} alt={`Ilustración editorial de ${editorial[1]}`} decoding="async" />}
                  {selectedProduct && <figcaption>{selectedProduct.name}{!selectedProduct.images[0] && <small>Fotografía del producto próximamente</small>}</figcaption>}
                </figure>
              )}
          </div>
          <div className="stand-slide__copy">
            <span className="stand-tag"><Sparkles aria-hidden="true" />{standTag}</span>
            <h3>{item.titulo}</h3>
            <p>{item.descripcion}</p>
            {item.includesEditorialYogurt && item.id !== 'yogur-griego' && <p className="stand-yogurt-note">Incluye yogur griego como referencia editorial, no como parte de un paquete.</p>}
            {item.note && <small>{item.note}</small>}
            {item.tipo !== 'combinacion' && <div className="stand-product-list" aria-label="Productos relacionados">
              {itemProducts.map((product) => <span key={product.id}>{product.name}</span>)}
            </div>}
            {item.tipo === 'combinacion' && (
              <div className="stand-ingredients" role="group" aria-label="Ingredientes">
                {itemProducts.map((product) => (
                  <button key={product.id} type="button" aria-pressed={selected === product.id} onClick={() => {
                    setPaused(true);
                    setSelected(selected === product.id ? null : product.id);
                  }}>
                  <span className="stand-thumb" aria-hidden="true"><ProductThumb product={product} /></span>
                    {product.name}
                  </button>
                ))}
              </div>
            )}
            <div className="stand-actions">
              {selectedProduct && <Link className="stand-contact" to={`/producto/${selectedProduct.slug}`}>Ver producto</Link>}
              {hasInformationalRoute && <Link className="primary-button" to={`/combinacion/${item.id}`}>
                {item.tipo === 'novedad' ? 'Descubre cómo combinarlo' : 'Conocer combinación'}
              </Link>}
              {item.id === 'yogur-griego' && <button className="stand-contact" type="button" onClick={() => onContact('Yogur griego')}>Consultar en BM Nuts</button>}
              {item.id === 'colada-morada' && <button className="stand-contact" type="button" onClick={() => onContact('Colada morada')}>Consultar en BM Nuts</button>}
            </div>
          </div>
        </article>
        {slides.length > 1 && <div className="stand-dots" aria-label="Elegir diapositiva">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              className={slideIndex === index ? 'is-active' : ''}
              aria-label={`Ir a diapositiva ${slideIndex + 1}: ${slide.titulo}`}
              aria-current={slideIndex === index ? 'true' : undefined}
              onClick={() => goTo(slideIndex)}
            />
          ))}
        </div>}
      </div>
    </section>
  );
}

export function CombinationDetail({ itemId, onContact }: { itemId: string; onContact: (product?: string) => void }) {
  const item = standItems.find((candidate) => candidate.id === itemId && isStandItemActive(candidate));
  if (!item) return <main className="section-shell not-found"><h1>Combinación no encontrada</h1><Link to="/">Volver al inicio</Link></main>;
  const itemProducts = item.productIds.map((id) => productById.get(id)).filter(Boolean) as Product[];
  const idea = preparationIdeas.find((candidate) => candidate.id === item.recipeId);
  const others = standItems.filter((candidate) => candidate.visible && candidate.id !== item.id && candidate.tipo === 'combinacion').slice(0, 3);

  return (
    <main className="combination-page section-shell">
      <Link className="back-link" to="/"><ArrowLeft aria-hidden="true" /> Volver al stand</Link>
      <header className="combination-hero">
        <div>
          <span className="eyebrow">{item.tipo === 'novedad' ? 'Novedad BM Nuts' : 'Idea para combinar'}</span>
          <h1>{item.titulo}</h1>
          <p>{item.descripcion}</p>
          {item.note && <small>{item.note}</small>}
        </div>
        {item.image && <img src={item.image} alt={item.imageAlt || `Afiche de ${item.titulo} en BM Nuts`} />}
      </header>
      <section className="combination-products" aria-labelledby="combination-products-title">
        <h2 id="combination-products-title">Productos para esta idea</h2>
        {item.includesEditorialYogurt && <p className="editorial-yogurt">Yogur griego <small>Novedad editorial; ficha comercial pendiente.</small></p>}
        <div className="combination-product-grid">
          {itemProducts.map((product) => (
            <Link to={`/producto/${product.slug}`} key={product.id} className="combination-product">
              <ProductThumb product={product} />
              <span>{product.name}</span>
              <small>Ver ficha real</small>
            </Link>
          ))}
        </div>
      </section>
      {idea && (
        <section className="preparation-panel" aria-labelledby="preparation-title">
          <span className="eyebrow">Idea de preparación</span>
          <h2 id="preparation-title">{idea.titulo}</h2>
          <p>{idea.descripcion}</p>
          <ol>{idea.pasos.map((step) => <li key={step}>{step}</li>)}</ol>
        </section>
      )}
      {item.tipo === 'combinacion' && <p className="combination-disclaimer">Los productos se muestran como sugerencia; consulta disponibilidad y presentaciones en el local.</p>}
      {item.tipo === 'novedad' && <button className="contact-open-button" type="button" onClick={() => onContact('Yogur griego')}>Consultar en BM Nuts</button>}
      <nav className="other-combinations" aria-label="Otras combinaciones">
        <h2>Otras combinaciones</h2>
        <div>{others.map((other) => <Link key={other.id} to={`/combinacion/${other.id}`}>{other.titulo}<ArrowRight aria-hidden="true" /></Link>)}</div>
      </nav>
    </main>
  );
}

export function RelatedProducts({ productId }: { productId: string }) {
  const related = (relatedProductIds[productId] || []).map((id) => productById.get(id)).filter(Boolean) as Product[];
  if (related.length === 0) return null;
  return (
    <aside className="related-products" aria-labelledby="related-title">
      <h2 id="related-title">Combina bien con</h2>
      <div>{related.map((product) => <Link key={product.id} to={`/producto/${product.slug}`}>{product.name}<ArrowRight aria-hidden="true" /></Link>)}</div>
    </aside>
  );
}

export const getCollectionProducts = (collectionId: string | null) => {
  const collection = visibleCollections.find((candidate) => candidate.id === collectionId);
  return collection ? { collection, ids: new Set(collection.productIds) } : null;
};

export const getStandSlides = () => standItems.filter((item: StandItem) => isStandItemActive(item));
