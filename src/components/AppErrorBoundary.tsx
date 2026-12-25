import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Brand } from './Brand';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('良渚灵韵页面呈现异常', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="not-found texture-earth">
          <header className="not-found__header">
            <Brand variant="light" size="sm" />
          </header>
          <section className="not-found__inner">
            <p className="eyebrow eyebrow--plain">SOMETHING WENT OUT OF VIEW</p>
            <h1>页面暂时无法呈现。</h1>
            <p className="not-found__copy">
              这不是文物本身的问题，而是页面运行时遇到了意外。你的本地记忆仍保存在浏览器中，可以刷新页面或返回首页重试。
            </p>
            <div className="not-found__actions">
              <button type="button" className="btn btn--solid-light" onClick={() => window.location.reload()}>
                刷新页面
              </button>
              <a className="btn btn--text" href={import.meta.env.BASE_URL}>
                返回首页
              </a>
            </div>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
