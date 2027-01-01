import Link from 'next/link';
import StoreImage from './StoreImage';

const featured = ['golden-solstice-suite', 'the-silver-halo-studs'];
const money = p => 'Rs. ' + (p.discountPrice || p.price).toLocaleString('en-PK');

export function StoreIntro({ products, title = 'Artificial Jewellery in Pakistan', children }) {
  const [suite, studs] = featured.map(slug => products.find(p => p.slug === slug));
  const lead = suite || products.find(p => p.defaultImg && p !== studs);
  return (
    <section className="rg-intro rg-wrap">
      <div>
        <h1 className="rg-label">{title}</h1>
        <div className="rg-tagline">Stellar<br/>jewellery,<br/><em>starry nights.</em></div>
        {children}
      </div>
      <div className="rg-scene">
        <svg viewBox="0 0 100 100" aria-hidden="true">{Array.from({length:8},(_,i)=>
          <ellipse key={i} cx="50" cy="26" rx="10" ry="23" transform={`rotate(${45*i} 50 50)`}/>)}</svg>
        {lead && <Link href={'/products/'+lead.slug} className="rg-arch">
          <StoreImage src={suite ? '/garden/golden-solstice-7730563e.webp' : lead.defaultImg} alt={suite ? 'Golden Solstice pendant worn with a silk top' : lead.name} loading="eager" fetchPriority="high"/>
          <span>{suite?'Featured suite':lead.name}<b>{money(lead)}</b></span>
        </Link>}
        {studs && <Link className="rg-cameo" href={'/products/'+studs.slug}>
          <StoreImage src="/garden/silver-halo-3e752711.webp" alt="Red Silver Halo stud worn on the ear" loading="eager"/>
          {studs.name}<b>{money(studs)}</b>
        </Link>}
      </div>
    </section>
  );
}

export default function Hero({ products, collections }) {
  const groups = collections.filter(c => !c.parentId);
  return <>
    <StoreIntro products={products}>
        <p>Shop artificial jewellery online: AAA Zircon studs and drops, China Gold pendants with chains, and matching pendant and earring sets. We ship from Lahore across Pakistan.</p>
        <div className="rg-row">
          <Link className="rg-primary" href="/collections/zircon-pendant-set">Shop zircon pendant sets →</Link>
          <Link className="rg-outline" href="/collections/zircon-earrings">Shop zircon earrings</Link>
        </div>
        <p><Link href="/collections/zircon-pendants">Shop China Gold pendants with chains</Link> · <Link href="/artificial-jewellery-lahore">Artificial jewellery in Lahore</Link> · <Link href="/artificial-jewellery-lahore#punjab-cost">Compare delivered prices in Punjab</Link>.</p>
        <p>Pay in advance via SadaPay or bank transfer, then upload your receipt at checkout.</p>
    </StoreIntro>
    <section id="collections" className="rg-wrap rg-gardens">
      <h2 id="our-collections">{groups.length===3?'Three':'Our'} little <em>gardens</em></h2>
      <div className="rg-grid">{groups.map(c=>{
        const image = products.find(p=>p.collectionId===c.id && p.defaultImg)?.defaultImg || c.img;
        return <Link key={c.id} href={'/collections/'+c.slug}>
          {image && <StoreImage src={image} alt=""/>}
          <h3>{c.name} →</h3>{({'zircon-earrings':'Studs, huggies and drops','zircon-pendants':'Pendants with chains','zircon-pendant-set':'Matching pendants and earrings'})[c.slug] || c.desc}
        </Link>;
      })}</div>
    </section>
  </>;
}
