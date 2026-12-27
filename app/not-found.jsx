import Link from 'next/link';
import Navbar from '../src/components/Navbar';
import Footer from '../src/components/Footer';
export default function NotFound(){
 return <div className="home-page">
  <Navbar/>
  <main id="main-content" tabIndex={-1} style={{minHeight:'60vh',padding:'130px 24px 60px',textAlign:'center'}}>
   <h1>We couldn’t find that page</h1>
   <p>It may have moved or the link may be incorrect.</p>
   <p style={{marginTop:20}}><Link className="rg-primary" href="/collections">Browse jewellery collections</Link></p>
   <p style={{marginTop:20}}><Link href="/">Return home</Link> · <Link href="/contact">Contact STELLARA</Link></p>
  </main>
  <Footer/>
 </div>;
}
