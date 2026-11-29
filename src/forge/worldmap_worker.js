// 세계 지도 바탕을 뒤에서 그린다 (본 화면이 멈추지 않게)
import { buildStatic } from "./worldmap_gen.js";
self.onmessage = (ev) => {
  try {
    const r = buildStatic(ev.data.pals);
    self.postMessage(r, [r.buf.buffer, r.L.buffer]);
  } catch (e) {
    self.postMessage({ error: String(e) });
  }
};
