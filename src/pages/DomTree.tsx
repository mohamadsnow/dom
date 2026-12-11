import { PageShell } from "../components/ui";
import DomTreeExplorer from "../components/DomTreeExplorer";

export default function DomTree() {
  return (
    <PageShell eyebrow="Interactive" title="DOM Tree Explorer">
      <p className="mb-8 max-w-3xl text-[#8A93A8]">
        بدل HTML فالـ textarea، وشوف كيفاش كيتحول لـ شجرة DOM. كليك على أي node باش تشوف علاقتو.
        هاد الأداة كتقرا HTML فقط، ما كتشغلش أي script.
      </p>
      <DomTreeExplorer />
    </PageShell>
  );
}
