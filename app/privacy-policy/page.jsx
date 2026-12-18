import ReadingPage from '../../src/components/ReadingPage';
import { metadataFor } from '../../src/lib/seo';
import { PolicyBody } from '../../src/components/PrivacyModal';

const path = '/privacy-policy';
export const metadata = metadataFor(path);

export default function Page() {
  return <ReadingPage path={path} title="Privacy Policy">
    <PolicyBody />
  </ReadingPage>;
}
