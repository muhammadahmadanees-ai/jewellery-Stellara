import ReadingPage from '../../src/components/ReadingPage';
import { metadataFor } from '../../src/lib/seo';
import { PolicyBody } from '../../src/components/RefundModal';

const path = '/refund-policy';
export const metadata = metadataFor(path);

export default function Page() {
  return <ReadingPage path={path} title="Refund and Return Policy">
    <PolicyBody />
  </ReadingPage>;
}
