export function AiFeatureNotice() {
  return (
    <div className="rounded-[2rem] border border-dashed border-coral/40 bg-[#fff6ef] p-5">
      <p className="font-display text-xs uppercase tracking-[0.32em] text-coral">AI Reserved</p>
      <h4 className="mt-2 font-display text-xl text-ink">AI 区域仅预留接口，不在当前阶段实现</h4>
      <p className="mt-3 text-sm leading-7 text-muted">
        已预留 `features/ai` 与 `features/settings` 模块位置，后续可以接 BYOK 或代理层。
      </p>
    </div>
  );
}

