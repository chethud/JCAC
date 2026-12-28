import { Component, type ReactNode } from "react";
export class PublicBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section>
        <h1>Something went wrong</h1>
        <a href="/">Home</a> · <a href="">Retry</a>
      </section>
    ) : (
      this.props.children
    );
  }
}
