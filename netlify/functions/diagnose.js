// GenRank diagnosis proxy.
// The API key lives ONLY in the Netlify environment variable GENRANK_API_KEY.
// It is never sent to the browser and never stored in this repository.
const BASE = "https://www.genrank.com/api/v2";

async function api(path, key) {
  const res = await fetch(BASE + path, {
    headers: { Authorization: "Bearer " + key, Accept: "application/json" },
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (_) {}
  if (!res.ok) {
    const err = new Error((data && data.error) || ("GenRank API " + res.status));
    err.status = res.status;
    throw err;
  }
  return data;
}

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  const q = (event.queryStringParameters || {});
  const brand = (q.brand || "").trim();
  const categoryQuery = (q.category || "").trim();
  if (!brand && !categoryQuery) return json(400, { error: "브랜드명이나 업종을 입력해 주세요." });

  const key = process.env.GENRANK_API_KEY;
  if (!key) {
    return json(503, {
      error: "서버에 GENRANK_API_KEY 환경변수가 아직 설정되지 않았습니다. Netlify 사이트 설정 > 환경변수에 키를 등록한 뒤 재배포해 주세요.",
      code: "MISSING_ENV",
    });
  }

  try {
    let entity = null, overview = null, category = null;

    if (brand) {
      const search = await api("/entities/search?language=ko&q=" + encodeURIComponent(brand), key);
      const list = search.entities || search.results || search.items || [];
      entity = list[0] || null;
      if (!entity) return json(404, { error: "'" + brand + "' 브랜드를 GenRank 지수에서 찾지 못했습니다. 다른 표기로 다시 시도해 보세요." });
      overview = await api("/entities/" + encodeURIComponent(entity.slug || entity.id) + "/overview?language=ko", key);
      const cats = overview.categories || [];
      category = cats.slice().sort((a, b) => (a.rank || 9999) - (b.rank || 9999))[0] || null;
    }

    if (categoryQuery) {
      const found = await api("/categories?language=ko&limit=20&q=" + encodeURIComponent(categoryQuery), key);
      const cats = found.categories || [];
      if (cats.length) category = Object.assign({}, category || {}, cats[0]);
    }
    if (!category || !category.key) return json(404, { error: "해당 업종 카테고리를 찾지 못했습니다." });

    const pin = entity ? "&pin=" + encodeURIComponent(entity.slug || entity.id) : "";
    const [rankings, history, matrix] = await Promise.all([
      api("/categories/" + encodeURIComponent(category.key) + "/rankings?language=ko&limit=20", key),
      api("/categories/" + encodeURIComponent(category.key) + "/history?language=ko&weeks=4&top=10" + (entity ? "&entity=" + encodeURIComponent(entity.slug || entity.id) : ""), key),
      api("/categories/" + encodeURIComponent(category.key) + "/matrix?language=ko&limit=15" + pin, key),
    ]);

    const weekStart = rankings.week_start || (history.weeks || []).slice(-1)[0]?.week_start || null;
    return json(200, {
      source: "GenRank.com",
      week_start: weekStart,
      entity: overview ? overview.entity : entity,
      overview_categories: overview ? overview.categories : [],
      trend: overview ? overview.trend : [],
      sources: overview ? overview.sources : ((matrix && matrix.sources) || []),
      co_mentions: overview ? overview.co_mentions : [],
      questions: overview ? overview.questions : [],
      category: rankings.category || category,
      rankings: rankings.rankings || [],
      previous_week: rankings.previous_week || null,
      history_weeks: history.weeks || [],
      history_entities: history.entities || [],
      history_points: history.points || [],
      surfaces: matrix.surfaces || [],
      matrix_rows: matrix.rows || [],
      matrix_window: matrix.window || null,
    });
  } catch (e) {
    return json(e.status === 429 ? 429 : 502, { error: e.message || "GenRank API 호출에 실패했습니다." });
  }
};
