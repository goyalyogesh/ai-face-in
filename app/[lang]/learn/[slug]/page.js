import GuidePage, { guideMetadata } from '@/components/GuidePage';

export const revalidate = 3600;
export const generateMetadata = (props) => guideMetadata('learn', props);
export default function Guide({ params }) { return <GuidePage type="learn" params={params} />; }
