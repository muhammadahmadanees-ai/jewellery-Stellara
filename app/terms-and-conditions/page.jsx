import ReadingPage from '../../src/components/ReadingPage';
import { metadataFor } from '../../src/lib/seo';
import { PolicyBody } from '../../src/components/TermsModal';

const path = '/terms-and-conditions';
export const metadata = metadataFor(path);

export default function Page() {
  return <ReadingPage path={path} title="Terms and Conditions">
    <PolicyBody />
  </ReadingPage>;
}
