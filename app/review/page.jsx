import Form from './Form';
export const metadata={title:'Review your purchase | STELLARA',robots:{index:false,follow:false},referrer:'no-referrer'};
export default function Review(){
  return <main id="main-content" className="container shopping-guide" style={{maxWidth:580,paddingBlock:64}}>
    <h1>Review your STELLARA purchase</h1>
    <Form/>
  </main>;
}
