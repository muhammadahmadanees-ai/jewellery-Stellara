import { slugify } from '../../../src/lib/slug';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import ReadingPage from '../../../src/components/ReadingPage';
import {getProducts} from '../../../src/lib/data';
import {availability,effectivePrice,affordableProducts,affordablePath} from '../../../src/lib/merchandising';
import catalogue from '../../../src/lib/catalogue.json';
import {connection} from 'next/server';
import guides from '../../../src/lib/guides.json';
import { metadataFor, origin } from '../../../src/lib/seo';

const visible = guides.filter(g => ['ready', 'published'].includes(g.status));
const findGuide = slug => visible.find(g => g['Proposed path'] === '/guides/' + slug);
export const dynamicParams = false;
export function generateStaticParams() {
  return visible.map(g => ({ slug: g['Proposed path'].split('/').pop() }));
}
export async function generateMetadata({ params }) {
  const g = findGuide((await params).slug);
  if (!g) notFound();
  const meta=metadataFor(g['Proposed path'], g.H1, g.image);
  if(g.status==='published'){
    meta.title=g.Title;
    meta.description=g['Description draft'];
    for(const target of [meta.openGraph,meta.twitter]){
      target.title=meta.title;
      target.description=meta.description;
    }
  }
  meta.openGraph.type='article';
  return meta;
}

const collectionLabels = {
  "/collections": "Browse jewellery collections",
  "/collections/zircon-earrings": "Shop zircon earrings",
  "/collections/zircon-pendants": "Shop zircon pendants",
  "/collections/zircon-pendant-set": "Shop zircon pendant sets",
};

const chinaTopics = [
  'Shop China Gold jewellery in Pakistan',
  'How does it compare with solid gold?',
  'Choosing a piece for your outfit',
  'What to expect from the finish',
  'Common questions',
];

function ChinaGold({products}) {
  return <>
    <p>At STELLARA, China Gold describes artificial jewellery with a gold look. Our pieces have a metal base. If you have a sensitivity, check the exact alloy and finish with us before ordering.</p>
    <h2 id={slugify(chinaTopics[0])}>{chinaTopics[0]}</h2>
    <p>To compare designs, browse <Link href="/collections/zircon-earrings">zircon earrings</Link>, <Link href="/collections/zircon-pendants">zircon pendants</Link> and <Link href="/collections/zircon-pendant-set">zircon pendant sets</Link>. For a China Gold necklace, the pendant collection is the place to compare chain-included designs with AAA Zircon. Each listing shows the design, current price in Pakistani rupees and available options. If you are choosing by budget, include the delivery charge and ask about materials or measurements before ordering.</p>
    {products.length>0 && <section aria-label="Gold-look designs">
      <h3>Gold-look designs currently listed</h3>
      <ul style={{paddingLeft:20}}>{products.map(p=><li key={p.id}><Link href={'/products/'+p.slug}>{p.name}</Link> — Rs. {effectivePrice(p).toLocaleString('en-PK')}</li>)}</ul>
      <p>The gold tone describes the colour. It does not specify the alloy or the plating process.</p>
    </section>}
    <h2 id={slugify(chinaTopics[1])}>{chinaTopics[1]}</h2>
    <p>A solid gold purchase usually starts with questions about karat and weight. Here you are choosing a design to wear. A gold colour in a photo tells you nothing about gold content or resale value.</p>
    <p>When comparing China Gold with other artificial jewellery, look past the label. Ask what touches your skin, whether the posts and backs use the same material and what care the finish needs. A stone description such as zircon describes a different part of the piece.</p>
    <h2 id={slugify(chinaTopics[2])}>{chinaTopics[2]}</h2>
    <p>Start with what you already wear. Compare a favourite pair with <Link href="/products/the-silver-halo-studs">the Silver Halo Studs</Link> by asking for the diameter in millimetres. For more movement, browse <Link href="/collections/zircon-earrings">drop earrings</Link> and check their length against your collar.</p>
    <p>For a pendant, measure a chain that sits comfortably above your neckline. Compare it with the chain supplied with <Link href="/collections/zircon-pendants">zircon pendants with chains</Link>. If you want matching earrings, open the <Link href="/collections/zircon-pendant-set">zircon pendant sets</Link> and check the listed pieces. Ring inclusion varies by design.</p>
    <h2 id={slugify(chinaTopics[3])}>{chinaTopics[3]}</h2>
    <p>The colour should hold up with everyday wear. Let perfume, hairspray and makeup setting spray dry before putting on jewellery. Direct contact can cause fading. See our <Link href="/guides/care">jewellery care guide</Link> for cleaning and storage tips.</p>
    <h2 id={slugify(chinaTopics[4])}>{chinaTopics[4]}</h2>
    <h3 id="can-i-wear-it-in-the-shower">Can I wear it in the shower?</h3>
    <p>Take it off before showering. The China Gold label does not guarantee water resistance.</p>
    <h3 id="how-can-i-compare-the-total-cost">How can I compare the total cost?</h3>
    <p>Add the <Link href="/shipping-policy">delivery charge</Link> to the listed price. Compare a set with the total for the individual pieces you actually want. Check sizing first because <Link href="/refund-policy">return eligibility depends on the issue</Link>.</p>
  </>;
}

export default async function Page({ params }) {
  const g = findGuide((await params).slug);
  if (!g) notFound();
  const china=g['Proposed path']==='/guides/china-gold-jewellery';
  const buying=g['Proposed path']==='/guides/buying';
  let products=[];
  if(china||buying){await connection();products=await getProducts(null,true).catch(()=>[]);}
  const gold=products.filter(p=>availability(p)==='in_stock' && effectivePrice(p)>0 && /China Gold/.test(catalogue['/products/'+p.slug]?.title||'')).slice(0,6);
  const topics = g['Proposed path'] === '/guides/china-gold-jewellery' ? chinaTopics : g.sections.map(s => s.title);
  return <ReadingPage path={g['Proposed path']} title={g.H1} article={{
    headline: g.H1, image: new URL(g.image, origin).href,
    datePublished: g.published || undefined, dateModified: g.modified || undefined,
    description: (await generateMetadata({ params })).description,
  }}>
    {g.intro && <p>{g.intro}</p>}
    <p style={{fontSize:'.9rem'}}>By <Link href="/about">STELLARA</Link></p>
    {g.status === 'published' && <figure style={{margin:'20px 0'}}>
      <Link href={g.Product}><Image unoptimized src={g.image} alt={g.Example} width={640} height={640} style={{width:'100%',maxWidth:420,height:'auto'}} /></Link>
      <figcaption>{g.Example}</figcaption>
    </figure>}
    {g.published && <p>Published <time dateTime={g.published}>{g.published}</time></p>}
    {g.modified && <p>Updated <time dateTime={g.modified}>{g.modified}</time></p>}
    {topics.length >= 4 && <nav aria-label="In this guide" style={{ marginBlock: 20 }}>
      <strong>In this guide</strong>
      <ul style={{ paddingLeft: 20 }}>{topics.map(topic =>
        <li key={topic}><a href={'#' + slugify(topic)}>{topic}</a></li>)}</ul>
    </nav>}
    {g['Proposed path'] === '/guides/china-gold-jewellery' ? <ChinaGold products={gold} /> :
      g.sections.map(s => <section key={s.title}><h2 id={slugify(s.title)}>{s.title}</h2><p>{s.text}</p></section>)}
    {g['Proposed path'] === '/guides/pendant-set' && <p><Link href="/collections/zircon-pendant-set#sets-with-ring">Compare prices for zircon pendant sets with a ring</Link></p>}
    {buying && affordableProducts(products).length>=4 && <p>Compare <Link href={affordablePath}>artificial jewellery under Rs. 2,000</Link> before adding delivery.</p>}
    {g['Proposed path'] === '/guides/care' ? (
      <p>Browse <Link href="/collections/zircon-earrings">zircon earrings</Link>, <Link href="/collections/zircon-pendants">zircon pendants</Link> and <Link href="/collections/zircon-pendant-set">zircon pendant sets</Link>.</p>
    ) : <p><Link href={g.Hub}>{collectionLabels[g.Hub] || "Browse jewellery collections"}</Link> · <Link href={g.Product}>{g.Example}</Link></p>}
    <p><Link href="/shipping-policy">Delivery charges</Link> · <Link href="/refund-policy">Return conditions</Link> · <Link href="/contact">Ask about measurements</Link></p>
    {visible.filter(other => g.related.includes(other['Proposed path'])).map(other =>
      <p key={other.H1}><Link href={other['Proposed path']}>{other.H1}</Link></p>)}
  </ReadingPage>;
}
