import { Skeleton } from './styles';

interface LoadingSkeletonProps {
  width?: string;
  height?: string;
  className?: string;
}

export default function LoadingSkeleton({
  width = '100%',
  height = '1rem',
  className,
}: LoadingSkeletonProps) {
  return <Skeleton $width={width} $height={height} className={className} />;
}

