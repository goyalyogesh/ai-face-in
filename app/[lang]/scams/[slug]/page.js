import GuidePage, { guideMetadata } from '@/components/GuidePage';

export const revalidate = 3600;
export const generateMetadata = (props) => guideMetadata('scams', props);
export default function ScamGuide({ params }) { return <GuidePage type="scams" params={params} />; }
