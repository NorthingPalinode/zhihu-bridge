import { Icon, Logo } from "./icons";

/** 极简顶部导航：只保留真正高频的 3 个真入口，不再堆砌双语副标题与装饰元素。 */
export function TopNav({ onHome, onNew, onRecent, onDemo, current }: {
  onHome: () => void; onNew: () => void; onRecent: () => void; onDemo: () => void; current?: "home" | "project";
}) {
  return (
    <header className="nav">
      <Logo onClick={onHome} />
      <span className="nav-tag">硬件出海英文页工作台</span>
      <span className="grow" />
      <nav className="nav-links" aria-label="主导航">
        <button type="button" className="nav-link" aria-current={current === "home" ? "page" : undefined} onClick={onRecent}>
          <Icon name="folder" small /><span>项目看板</span>
        </button>
        <button type="button" className="nav-link nav-demo" onClick={onDemo}>
          <Icon name="play" small /><span>试玩示例</span>
        </button>
        <button type="button" className="btn btn-primary" onClick={onNew}>
          <Icon name="plus" small /><span>新建项目</span>
        </button>
      </nav>
    </header>
  );
}
