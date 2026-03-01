import { useState, useEffect, useCallback } from "react";

// ─── DATA ────────────────────────────────────────────────────
const PRODUCT = {
  title: "게이밍 노트북 급처합니다",
  body: "i7 13세대 / 램16 / RTX4060 / SSD512 / 15.6인치 144hz / 윈도우11 / 구매 6개월 / 하자없음 / 충전기포함",
  price: 780000,
  condition: "A급",
  image: "💻",
  source: "당근마켓",
  url: "daangn.com/articles/a8f2k9...",
};

const SPECS = [
  { icon: "⚡", key: "CPU", value: "i7-13650HX", ok: true },
  { icon: "🧠", key: "RAM", value: "16GB DDR5", ok: true },
  { icon: "🎮", key: "GPU", value: "RTX 4060 8GB", ok: true },
  { icon: "💾", key: "SSD", value: "512GB NVMe", ok: false },
  { icon: "🖥️", key: "화면", value: '15.6" FHD 144Hz', ok: true },
  { icon: "📅", key: "사용기간", value: "약 6개월", ok: true },
];

const PURPOSES = [
  { id: "edu", icon: "📚", label: "교육용", desc: "문서작업, 온라인 강의" },
  { id: "game", icon: "🎮", label: "고사양 게임용", desc: "AAA 타이틀, 스팀 게임" },
  { id: "code", icon: "💻", label: "코딩용", desc: "개발환경, IDE, 빌드" },
  { id: "video", icon: "🎬", label: "영상편집용", desc: "프리미어, 다빈치" },
  { id: "other", icon: "✏️", label: "기타", desc: "직접 입력" },
];

const FITNESS = {
  edu: { score: 35, grade: "bad", title: "교육용으로는 과한 사양이에요", msg: "게이밍 노트북이라 무겁고(2.2kg) 배터리가 짧아 휴대가 불편합니다. 같은 가격에 더 가볍고 배터리 긴 제품이 많아요.", alts: [
    { name: "MacBook Air M2", score: 95, used: 850000, emoji: "🍎", why: "1.24kg, 18시간 배터리" },
    { name: "LG 그램 15 (2023)", score: 90, used: 920000, emoji: "🪶", why: "1.12kg, 올데이 배터리" },
    { name: "삼성 갤럭시북3", score: 82, used: 650000, emoji: "📱", why: "1.58kg, 긴 배터리" },
  ]},
  game: { score: 88, grade: "great", title: "게이밍에 딱 맞는 제품이에요!", msg: "i7+RTX4060이면 대부분의 AAA 게임을 FHD 고옵션 60fps 이상 구동 가능합니다. 144Hz 패널도 FPS에 유리합니다.", alts: [] },
  code: { score: 72, grade: "ok", title: "코딩에 쓸 수 있지만 아쉬운 점이 있어요", msg: "빌드 성능은 좋지만 16GB RAM은 Docker+IDE+브라우저 동시 사용 시 부족할 수 있고, 2.2kg 무게와 짧은 배터리가 단점입니다.", alts: [
    { name: "MacBook Pro 14 M3", score: 95, used: 1650000, emoji: "🍎", why: "최고의 개발환경, Retina" },
    { name: "ThinkPad T14s Gen4", score: 88, used: 1050000, emoji: "🔴", why: "최적의 키보드, 1.22kg" },
  ]},
  video: { score: 62, grade: "ok", title: "기본 편집은 가능하지만 전문 작업엔 부족해요", msg: "RTX4060 CUDA가 도움되지만 FHD 해상도는 4K 편집에 부족하고, 16GB RAM은 복잡한 프로젝트에서 병목됩니다.", alts: [
    { name: "MacBook Pro 14 M3 Pro", score: 95, used: 2100000, emoji: "🍎", why: "ProRes 가속, 미니LED" },
    { name: "ASUS ProArt 16", score: 85, used: 1400000, emoji: "🎨", why: "4K OLED, DCI-P3 100%" },
  ]},
  other: { score: 75, grade: "ok", title: "범용 사용에 적합한 고성능 노트북이에요", msg: "대부분의 작업을 무리 없이 처리할 수 있는 사양입니다. 다만 휴대성과 배터리 수명은 고려해야 합니다.", alts: [] },
};

const REFS = [
  { icon: "🛒", label: "네이버 쇼핑 최저가", price: "1,290,000원", tag: "신품", url: "shopping.naver.com" },
  { icon: "🔍", label: "\"ASUS TUF F15 중고 시세\" 검색결과", price: "800,000~950,000원", tag: "시세", url: "search.naver.com" },
  { icon: "🥕", label: "당근마켓 유사 매물 2건", price: "820,000~900,000원", tag: "매물", url: "daangn.com" },
  { icon: "📦", label: "쿠팡 최저가", price: "1,310,000원", tag: "신품", url: "coupang.com" },
];

function fmt(n) { return n.toLocaleString("ko-KR") + "원"; }

// ─── STEP COMPONENTS ─────────────────────────────────────────

function Step0_Share({ onNext }) {
  useEffect(() => { const t = setTimeout(onNext, 1800); return () => clearTimeout(t); }, [onNext]);
  return (
    <div style={{ textAlign: "center", padding: "36px 20px" }}>
      <div style={{ position: "relative", display: "inline-block" }}>
        <div style={{ width: 80, height: 80, borderRadius: 20, background: "#FF6F0F", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, margin: "0 auto", animation: "popIn 0.4s cubic-bezier(.175,.885,.32,1.275) both" }}>🥕</div>
        <div style={{ position: "absolute", bottom: -4, right: -4, width: 28, height: 28, borderRadius: "50%", background: "#10B981", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, border: "3px solid #FAFAFA", animation: "popIn 0.4s ease 0.3s both" }}>→</div>
      </div>
      <div style={{ fontSize: 16, fontWeight: 800, color: "#111827", marginTop: 20 }}>당근마켓에서 공유됨</div>
      <div style={{ background: "#F3F4F6", borderRadius: 10, padding: "10px 14px", marginTop: 14, fontFamily: "monospace", fontSize: 12, color: "#6B7280", wordBreak: "break-all" }}>{PRODUCT.url}</div>
      <div style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10B981", animation: "pulse 1s ease infinite" }} />
        <span style={{ fontSize: 13, color: "#6B7280" }}>중고나라에서 수신 중...</span>
      </div>
    </div>
  );
}

function Step1_Parsing({ onNext }) {
  const [line, setLine] = useState(0);
  const lines = [
    { text: "OG 태그 파싱...", done: true },
    { text: `제목: "${PRODUCT.title}"`, done: true },
    { text: `가격: ${fmt(PRODUCT.price)}`, done: true },
    { text: "본문 사양 키워드 추출 중...", done: false },
    { text: "이미지 브랜드 감지 중...", done: false },
  ];
  useEffect(() => {
    const timers = [];
    for (let i = 0; i <= lines.length; i++) timers.push(setTimeout(() => setLine(i), i * 500));
    timers.push(setTimeout(onNext, lines.length * 500 + 600));
    return () => timers.forEach(clearTimeout);
  }, [onNext]);

  return (
    <div style={{ padding: "20px 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <div style={{ width: 32, height: 32, borderRadius: 10, background: "#EDE9FE", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🔍</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>게시글 파싱 중</div>
          <div style={{ fontSize: 11, color: "#9CA3AF" }}>상품 정보를 추출하고 있어요</div>
        </div>
      </div>
      <div style={{ background: "#111827", borderRadius: 12, padding: 14, fontFamily: "'JetBrains Mono', monospace", fontSize: 11, lineHeight: 1.8 }}>
        {lines.map((l, i) => (
          <div key={i} style={{ opacity: i < line ? 1 : 0.15, transition: "opacity 0.3s ease", color: "#E5E7EB" }}>
            <span style={{ color: i < line ? "#34D399" : "#6B7280" }}>{i < line ? "✓" : "○"}</span>{" "}{l.text}
          </div>
        ))}
      </div>
    </div>
  );
}

function Step2_SpecResult({ onNext }) {
  const [rev, setRev] = useState(0);
  useEffect(() => { const t = setInterval(() => setRev(r => r < SPECS.length ? r + 1 : r), 150); return () => clearInterval(t); }, []);
  return (
    <div style={{ padding: "20px 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 18 }}>💻</span>
        <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>ASUS TUF Gaming F15</div>
        <span style={{ padding: "2px 8px", borderRadius: 12, background: "#8B5CF620", color: "#7C3AED", fontSize: 10, fontWeight: 700 }}>AI 추정</span>
      </div>
      <div style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 14 }}>{PRODUCT.body}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 14 }}>
        {SPECS.map((s, i) => (
          <div key={i} style={{
            padding: "8px", borderRadius: 8, background: "#F9FAFB", border: "1px solid #E5E7EB", textAlign: "center",
            opacity: i < rev ? 1 : 0.15, transition: "all 0.25s ease",
          }}>
            <div style={{ fontSize: 14 }}>{s.icon}</div>
            <div style={{ fontSize: 8, color: "#9CA3AF", fontWeight: 600, marginTop: 2 }}>{s.key}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: s.ok ? "#065F46" : "#92400E" }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <div style={{ flex: 1, padding: "8px 10px", borderRadius: 8, background: "#ECFDF5" }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: "#065F46", marginBottom: 3 }}>👍 장점</div>
          <div style={{ fontSize: 10, color: "#374151", lineHeight: 1.5 }}>고성능 CPU/GPU, 144Hz 패널, 합리적 가격</div>
        </div>
        <div style={{ flex: 1, padding: "8px 10px", borderRadius: 8, background: "#FEE2E2" }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: "#991B1B", marginBottom: 3 }}>👎 단점</div>
          <div style={{ fontSize: 10, color: "#374151", lineHeight: 1.5 }}>512GB 부족 가능, 2.2kg 무거움, 짧은 배터리</div>
        </div>
      </div>
      <button onClick={onNext} style={{
        width: "100%", marginTop: 14, padding: "13px", borderRadius: 12,
        background: "linear-gradient(135deg, #8B5CF6, #7C3AED)", color: "#fff",
        border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer",
        boxShadow: "0 4px 14px rgba(139,92,246,0.3)",
      }}>
        🎯 구매 목적 선택하기
      </button>
    </div>
  );
}

function Step3_Purpose({ onSelect }) {
  return (
    <div style={{ padding: "20px 0" }}>
      <div style={{ fontSize: 15, fontWeight: 800, color: "#111827", marginBottom: 4 }}>🎯 이 노트북, 어디에 쓰실 건가요?</div>
      <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 14 }}>목적에 맞는 제품인지 AI가 판별해드려요</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {PURPOSES.map((p, i) => (
          <button key={p.id} onClick={() => onSelect(p.id)} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "14px 16px",
            background: "#fff", border: "1px solid #E5E7EB", borderRadius: 12,
            cursor: "pointer", transition: "all 0.15s ease",
            animation: `fadeSlideUp 0.3s ease ${i * 50}ms both`,
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#C4B5FD"; e.currentTarget.style.background = "#FAFAFF"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#E5E7EB"; e.currentTarget.style.background = "#fff"; }}
          >
            <span style={{ fontSize: 22 }}>{p.icon}</span>
            <div style={{ textAlign: "left", flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{p.label}</div>
              <div style={{ fontSize: 11, color: "#9CA3AF" }}>{p.desc}</div>
            </div>
            <span style={{ color: "#D1D5DB" }}>›</span>
          </button>
        ))}
      </div>
      <button onClick={() => onSelect("_skip")} style={{
        width: "100%", marginTop: 10, padding: "10px", background: "none",
        border: "none", color: "#9CA3AF", fontSize: 12, cursor: "pointer",
      }}>
        건너뛰고 바로 가격 분석 →
      </button>
    </div>
  );
}

function Step4_FitnessLoading({ purpose, onDone }) {
  const [s, setS] = useState(0);
  const p = PURPOSES.find(x => x.id === purpose);
  const steps = [`${p?.label} 기준 사양 평가 중...`, "적합성 점수 산출 중...", "대안 제품 검토 중..."];
  useEffect(() => {
    const ts = [setTimeout(() => setS(1), 700), setTimeout(() => setS(2), 1400), setTimeout(onDone, 2200)];
    return () => ts.forEach(clearTimeout);
  }, [onDone]);
  return (
    <div style={{ textAlign: "center", padding: "40px 0" }}>
      <div style={{ fontSize: 40, marginBottom: 14, animation: "pulse 1.2s ease infinite" }}>🤖</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>{steps[s]}</div>
      <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>{p?.icon} {p?.label} 기준</div>
      <div style={{ display: "flex", gap: 4, justifyContent: "center", marginTop: 20 }}>
        {steps.map((_, i) => <div key={i} style={{ width: 32, height: 3, borderRadius: 2, background: i <= s ? "#8B5CF6" : "#E5E7EB", transition: "background 0.3s" }} />)}
      </div>
    </div>
  );
}

function Step5_Fitness({ purpose, onContinue }) {
  const f = FITNESS[purpose] || FITNESS.other;
  const colors = { great: { bg: "#ECFDF5", bd: "#A7F3D0", tx: "#065F46", bar: "#10B981" }, ok: { bg: "#FEF3C7", bd: "#FDE68A", tx: "#92400E", bar: "#F59E0B" }, bad: { bg: "#FEE2E2", bd: "#FECACA", tx: "#991B1B", bar: "#EF4444" } };
  const c = colors[f.grade];
  const p = PURPOSES.find(x => x.id === purpose);

  return (
    <div style={{ padding: "20px 0" }}>
      <div style={{ background: c.bg, borderRadius: 14, padding: 16, border: `1px solid ${c.bd}`, marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 10, color: c.tx, fontWeight: 600 }}>{p?.icon} {p?.label} 적합도</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: c.tx, marginTop: 4 }}>{f.title}</div>
          </div>
          <div style={{ width: 50, height: 50, borderRadius: "50%", background: c.bar, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 900, boxShadow: `0 4px 12px ${c.bar}40` }}>
            {f.score}
          </div>
        </div>
        <div style={{ height: 5, borderRadius: 3, background: `${c.bd}`, marginTop: 12, overflow: "hidden" }}>
          <div style={{ height: "100%", borderRadius: 3, background: c.bar, width: `${f.score}%`, animation: "barGrow 0.8s ease both" }} />
        </div>
        <div style={{ fontSize: 12, color: "#374151", lineHeight: 1.7, marginTop: 12 }}>{f.msg}</div>
      </div>

      {f.alts.length > 0 && (
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E5E7EB", padding: 14, marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 10 }}>💡 이 목적에 더 적합한 제품</div>
          {f.alts.map((a, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "10px", borderRadius: 10,
              background: "#F9FAFB", marginBottom: 6, animation: `fadeSlideUp 0.3s ease ${i * 80}ms both`,
            }}>
              <span style={{ fontSize: 22 }}>{a.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#111827" }}>{a.name}</div>
                <div style={{ fontSize: 10, color: "#6B7280" }}>{a.why}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#7C3AED" }}>{fmt(a.used)}</div>
                <div style={{ fontSize: 9, color: "#10B981", fontWeight: 700 }}>{a.score}점</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <button onClick={onContinue} style={{
        width: "100%", padding: "13px", borderRadius: 12,
        background: "linear-gradient(135deg, #10B981, #059669)", color: "#fff",
        border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer",
        boxShadow: "0 4px 14px rgba(16,185,129,0.3)",
      }}>
        💰 {f.grade === "bad" ? "그래도 이 제품 가격 분석하기" : "가격 분석 계속하기"}
      </button>
    </div>
  );
}

function Step6_PriceLoading({ onDone }) {
  const [s, setS] = useState(0);
  const steps = ["신품 최저가 조회 중...", "중고 시세 검색 중...", "참고 링크 수집 중...", "AI 적정가 산정 중...", "가성비 등급 산출 중..."];
  useEffect(() => {
    const ts = steps.map((_, i) => setTimeout(() => setS(i), i * 600));
    ts.push(setTimeout(onDone, steps.length * 600 + 400));
    return () => ts.forEach(clearTimeout);
  }, [onDone]);
  return (
    <div style={{ textAlign: "center", padding: "36px 0" }}>
      <div style={{ fontSize: 40, marginBottom: 14, animation: "pulse 1.2s ease infinite" }}>💰</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>{steps[s]}</div>
      <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>3-Layer 적정가 산정</div>
      <div style={{ display: "flex", gap: 3, justifyContent: "center", marginTop: 20 }}>
        {steps.map((_, i) => <div key={i} style={{ width: 24, height: 3, borderRadius: 2, background: i <= s ? "#10B981" : "#E5E7EB", transition: "background 0.3s" }} />)}
      </div>
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 4, maxWidth: 220, margin: "20px auto 0" }}>
        {steps.map((st, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, opacity: i <= s ? 1 : 0.25, transition: "opacity 0.3s" }}>
            <span style={{ width: 16, height: 16, borderRadius: "50%", background: i < s ? "#10B981" : i === s ? "#3B82F6" : "#E5E7EB", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 700, transition: "background 0.3s" }}>
              {i < s ? "✓" : i + 1}
            </span>
            <span style={{ color: i <= s ? "#374151" : "#9CA3AF", textAlign: "left" }}>{st.replace("...", "")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Step7_FinalResult({ purpose, onReset }) {
  const f = FITNESS[purpose] || FITNESS.other;
  const pc = PURPOSES.find(x => x.id === purpose);

  return (
    <div style={{ padding: "16px 0" }}>
      {/* Grade Banner */}
      <div style={{ background: "linear-gradient(135deg, #ECFDF5, #D1FAE5)", borderRadius: 16, padding: "20px 16px", textAlign: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 36 }}>💻</div>
        <div style={{ fontSize: 14, fontWeight: 800, color: "#111827", marginTop: 6 }}>ASUS TUF Gaming F15</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 8 }}>
          <span style={{ padding: "4px 14px", borderRadius: 20, background: "#10B981", color: "#fff", fontSize: 13, fontWeight: 800 }}>🟢 극상</span>
          {purpose && purpose !== "_skip" && (
            <span style={{ padding: "4px 14px", borderRadius: 20, background: f.grade === "great" ? "#10B981" : f.grade === "ok" ? "#F59E0B" : "#EF4444", color: "#fff", fontSize: 11, fontWeight: 700 }}>
              {pc?.icon} {f.score}점
            </span>
          )}
        </div>
      </div>

      {/* Price Comparison */}
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E5E7EB", padding: 16, marginBottom: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
          {[
            { label: "판매가", value: "780,000원", color: "#111827" },
            { label: "적정 중고가", value: "876,000원", color: "#2563EB" },
            { label: "신품 최저가", value: "1,290,000원", color: "#6B7280" },
          ].map((x, i) => (
            <div key={i} style={{ textAlign: "center", padding: "10px 4px", borderRadius: 10, background: "#F9FAFB" }}>
              <div style={{ fontSize: 9, color: "#9CA3AF", marginBottom: 2 }}>{x.label}</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: x.color }}>{x.value}</div>
            </div>
          ))}
        </div>

        {/* Bar Chart */}
        <div style={{ fontSize: 11, fontWeight: 600, color: "#374151", marginBottom: 8 }}>가격 비교</div>
        {[
          { label: "판매가", value: 780000, pct: 60, color: "#10B981" },
          { label: "적정가", value: 876000, pct: 68, color: "#3B82F6" },
          { label: "신품가", value: 1290000, pct: 100, color: "#D1D5DB" },
        ].map((b, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: 10, color: "#6B7280" }}>{b.label}</span>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#374151" }}>{fmt(b.value)}</span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: "#F3F4F6", overflow: "hidden" }}>
              <div style={{ height: "100%", borderRadius: 3, background: b.color, width: `${b.pct}%`, animation: `barGrow 0.8s ease ${i * 150}ms both` }} />
            </div>
          </div>
        ))}

        {/* AI Analysis */}
        <div style={{ padding: 12, borderRadius: 10, background: "#ECFDF5", border: "1px solid #A7F3D040", marginTop: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#065F46", marginBottom: 4 }}>🟢 AI 분석 결과</div>
          <div style={{ fontSize: 11, color: "#374151", lineHeight: 1.7 }}>
            적정 중고가(876,000원) 대비 <strong>96,000원 저렴</strong>합니다.{" "}
            {purpose && purpose !== "_skip" && f.grade === "great" && `${pc?.label}으로도 적합한 제품이라 `}
            A급 상태에서 이 가격은 확실한 가성비입니다!
          </div>
        </div>
      </div>

      {/* Purpose Summary (if selected) */}
      {purpose && purpose !== "_skip" && (
        <div style={{
          background: "#fff", borderRadius: 14, border: "1px solid #E5E7EB", padding: 14, marginBottom: 12,
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>{pc?.icon} 구매목적 분석 요약</div>
          <div style={{
            display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8,
            background: f.grade === "great" ? "#ECFDF5" : f.grade === "ok" ? "#FEF3C7" : "#FEE2E2",
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: f.grade === "great" ? "#10B981" : f.grade === "ok" ? "#F59E0B" : "#EF4444",
              color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 900,
            }}>{f.score}</div>
            <div style={{ fontSize: 11, color: "#374151", flex: 1 }}>{f.title}</div>
          </div>
        </div>
      )}

      {/* Reference Links */}
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E5E7EB", padding: 14, marginBottom: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 10 }}>📎 가격 참고 소스</div>
        {REFS.map((r, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "9px 10px", borderRadius: 8, background: "#F9FAFB", marginBottom: 4,
            cursor: "pointer", transition: "background 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "#EDE9FE"}
          onMouseLeave={e => e.currentTarget.style.background = "#F9FAFB"}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: 14 }}>{r.icon}</span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.label}</div>
                <div style={{ fontSize: 9, color: "#9CA3AF" }}>{r.url}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#111827" }}>{r.price}</div>
                <div style={{ fontSize: 8, color: "#9CA3AF" }}>{r.tag}</div>
              </div>
              <span style={{ color: "#2563EB", fontSize: 12 }}>↗</span>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 8 }}>
        <button style={{
          flex: 1, padding: "13px", borderRadius: 12, background: "#FF6F0F",
          color: "#fff", border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer",
        }}>🥕 당근마켓에서 보기</button>
        <button style={{
          padding: "13px 14px", borderRadius: 12, background: "#F3F4F6",
          color: "#6B7280", border: "none", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>공유</button>
      </div>
      <button onClick={onReset} style={{
        width: "100%", marginTop: 8, padding: "10px", background: "none",
        border: "1px solid #E5E7EB", borderRadius: 12, color: "#9CA3AF",
        fontSize: 12, cursor: "pointer",
      }}>
        ← 처음으로 돌아가기
      </button>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────
const FLOW = ["share", "parsing", "specResult", "purpose", "fitnessLoading", "fitness", "priceLoading", "finalResult"];

export default function FullFlow() {
  const [step, setStep] = useState("share");
  const [purpose, setPurpose] = useState(null);

  const stepIdx = FLOW.indexOf(step);
  const totalSteps = FLOW.length;

  const reset = () => { setStep("share"); setPurpose(null); };

  const goShare = useCallback(() => setStep("parsing"), []);
  const goParsing = useCallback(() => setStep("specResult"), []);
  const goSpec = useCallback(() => setStep("purpose"), []);
  const goFitnessLoad = useCallback(() => setStep("fitness"), []);
  const goPriceLoad = useCallback(() => setStep("finalResult"), []);

  const handlePurpose = (pid) => {
    setPurpose(pid);
    if (pid === "_skip") { setStep("priceLoading"); }
    else { setStep("fitnessLoading"); }
  };

  return (
    <div style={{
      maxWidth: 420, margin: "0 auto", minHeight: "100vh", background: "#FAFAFA",
      fontFamily: "'Pretendard', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    }}>
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes pulse { 0%,100% { transform: scale(1) } 50% { transform: scale(1.12) } }
        @keyframes barGrow { from { width: 0% } }
        @keyframes popIn { from { opacity: 0; transform: scale(0.5) } to { opacity: 1; transform: scale(1) } }
        * { box-sizing: border-box; }
      `}</style>

      {/* Status bar */}
      <div style={{ padding: "12px 20px 8px", display: "flex", justifyContent: "space-between", fontSize: 12, color: "#9CA3AF" }}>
        <span style={{ fontWeight: 600 }}>9:41</span><div>📶 🔋</div>
      </div>

      {/* Header */}
      <div style={{ padding: "6px 20px 12px", background: "#fff", borderBottom: "1px solid #F3F4F6" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800, background: "linear-gradient(135deg, #111827, #374151)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>중고나라 💰</h1>
          </div>
          <div style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600 }}>
            {stepIdx + 1} / {totalSteps}
          </div>
        </div>
        {/* Progress */}
        <div style={{ display: "flex", gap: 2, marginTop: 10 }}>
          {FLOW.map((_, i) => (
            <div key={i} style={{
              flex: 1, height: 3, borderRadius: 2,
              background: i <= stepIdx ? (i <= 2 ? "#8B5CF6" : i <= 5 ? "#F59E0B" : "#10B981") : "#E5E7EB",
              transition: "background 0.4s ease",
            }} />
          ))}
        </div>
        {/* Phase labels */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
          <span style={{ fontSize: 8, color: stepIdx <= 2 ? "#8B5CF6" : "#D1D5DB", fontWeight: 700 }}>파싱</span>
          <span style={{ fontSize: 8, color: stepIdx > 2 && stepIdx <= 5 ? "#F59E0B" : "#D1D5DB", fontWeight: 700 }}>목적분석</span>
          <span style={{ fontSize: 8, color: stepIdx > 5 ? "#10B981" : "#D1D5DB", fontWeight: 700 }}>가격분석</span>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "0 20px 40px" }} key={step}>
        <div style={{ animation: "fadeIn 0.3s ease" }}>
          {step === "share" && <Step0_Share onNext={goShare} />}
          {step === "parsing" && <Step1_Parsing onNext={goParsing} />}
          {step === "specResult" && <Step2_SpecResult onNext={goSpec} />}
          {step === "purpose" && <Step3_Purpose onSelect={handlePurpose} />}
          {step === "fitnessLoading" && <Step4_FitnessLoading purpose={purpose} onDone={goFitnessLoad} />}
          {step === "fitness" && <Step5_Fitness purpose={purpose} onContinue={() => setStep("priceLoading")} />}
          {step === "priceLoading" && <Step6_PriceLoading onDone={goPriceLoad} />}
          {step === "finalResult" && <Step7_FinalResult purpose={purpose} onReset={reset} />}
        </div>
      </div>
    </div>
  );
}
