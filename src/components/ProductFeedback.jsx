export default function ProductFeedback({data,product}){
  if(!data) return null;
  return <section aria-label="Customer reviews" className="shopping-guide" style={{overflowWrap:'anywhere'}}>
    <h2>Customer reviews</h2>
    {data.summary ? <p>{data.summary.ratingValue} out of 5 · {data.rows.length} verified {data.rows.length===1?'purchase':'purchases'}</p>
      : <p>No published reviews yet. After delivery, ask STELLARA for your private review link.</p>}
    {data.rows.map(r=><article key={r.id} style={{paddingBlock:14}}>
      <h3>{r.rating}/5 · Verified purchase</h3>
      <time dateTime={r.submitted_at}>{r.submitted_at.slice(0,10)}</time>
      <p>{r.body}</p>
      {r.has_photo && <img loading="lazy" width="200" alt={'Customer photo of '+product.name} src={'/api/reviews?id='+r.id}/>}
    </article>)}
  </section>;
}
