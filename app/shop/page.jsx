import GardenCompare from '../../src/components/GardenCompare';
import Navbar from '../../src/components/Navbar';
import Footer from '../../src/components/Footer';
import CartDrawer from '../../src/components/CartDrawer';
import CollectionProductsGrid from '../../src/components/CollectionProductsGrid';
import {getProducts} from '../../src/lib/data';

export const metadata={title:'Shop all jewellery | STELLARA',robots:{index:false,follow:true}};
export default async function Shop({searchParams}){
  const params=await searchParams;
  const products=await getProducts();
  const saved=params.saved==='1';
  return <div className="home-page">
    <Navbar/>
    <main id="main-content" className="rg-wrap rg-shop" tabIndex={-1}>
      <h1>Shop all jewellery</h1>
      {params.compare==='1' && <GardenCompare products={products}/>}
      <CollectionProductsGrid key={String(saved)} products={products} savedOnly={saved}/>
    </main>
    <Footer/><CartDrawer/>
  </div>;
}
