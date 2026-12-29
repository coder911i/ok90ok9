import React, { Suspense, lazy } from "react";
const ThreeArtifactViewer = lazy(() => import("./ThreeArtifactViewer"));
class ThreeErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}
const LazyThreeViewer = ({
  kind,
  modelUrl,
  modelLabel,
  accentColor,
  heightClass,
  interactive,
  fallback
}) => {
  return <ThreeErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <ThreeArtifactViewer
    kind={kind}
    modelUrl={modelUrl}
    modelLabel={modelLabel}
    accentColor={accentColor}
    heightClass={heightClass}
    interactive={interactive}
    fallback={fallback}
  />
      </Suspense>
    </ThreeErrorBoundary>;
};
export {
  LazyThreeViewer
};
