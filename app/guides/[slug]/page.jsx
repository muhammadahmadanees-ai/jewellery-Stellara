import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReadingPage from '../../../src/components/ReadingPage';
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

function ChinaGold() {
  return <>
    <p>At STELLARA, China Gold describes artificial jewellery with a gold look. The name alone tells you neither the base metal nor how the surface was finished. If either matters to you, ask about the exact piece before buying.</p>
    <h2>How does it compare with solid gold?</h2>
    <p>A solid gold purchase usually starts with questions about karat and weight. Here you are choosing a design to wear. A gold colour in a photo tells you nothing about gold content or resale value.</p>
    <p>When comparing China Gold with other artificial jewellery, look past the label. Ask what touches your skin, whether the posts and backs use the same material and what care the finish needs. A stone description such as zircon describes a different part of the piece.</p>
    <h2>Choosing a piece for your outfit</h2>
    <p>Start with what you already wear. Compare a favourite pair with <Link href="/products/the-silver-halo-studs">the Silver Halo Studs</Link> by asking for the diameter in millimetres. For more movement, browse <Link href="/collections/zircon-earrings">drop earrings</Link> and check their length against your collar.</p>
    <p>For a pendant, measure a chain that sits comfortably above your neckline. Compare it with the chain supplied with <Link href="/collections/zircon-pendants">a single pendant</Link>. If you want matching earrings, open the <Link href="/collections/zircon-pendant-set">pendant sets</Link> and check the listed pieces. Ring inclusion varies by design.</p>
    <h2>What to expect from the finish</h2>
    <p>You can try a different shape or colour without buying solid gold. The trade-off is that a surface finish can change with wear. Apply perfume before putting on jewellery, wipe each piece with a dry soft cloth and store it separately away from moisture.</p>
    <h2>Common questions</h2>
    <h3>Can I wear it in the shower?</h3>
    <p>Take it off before showering. The China Gold label does not guarantee water resistance.</p>
    <h3>How can I compare the total cost?</h3>
    <p>Add the <Link href="/shipping-policy">delivery charge</Link> to the listed price. Compare a set with the total for the individual pieces you actually want. Check sizing first because <Link href="/refund-policy">returns cover defects and breakage</Link>.</p>
  </>;
}

export default async function Page({ params }) {
  const g = findGuide((await params).slug);
  if (!g) notFound();
  return <ReadingPage path={g['Proposed path']} title={g.H1} article={{
    headline: g.H1, image: origin + g.image,
    datePublished: g.published || undefined, dateModified: g.modified || undefined,
    author: { '@type':'Organization', name:'STELLARA' },
  }}>
    {g.published && <time dateTime={g.published}>{g.published}</time>}
    {g['Proposed path'] === '/guides/china-gold-jewellery' ? <ChinaGold /> :
      g.sections.map(s => <section key={s.title}><h2>{s.title}</h2><p>{s.text}</p></section>)}
    <p><Link href={g.Hub}>Explore the collection</Link> · <Link href={g.Product}>{g.Example}</Link></p>
    {visible.filter(other => g.related.includes(other['Proposed path'])).map(other =>
      <p key={other.H1}><Link href={other['Proposed path']}>{other.H1}</Link></p>)}
  </ReadingPage>;
}
