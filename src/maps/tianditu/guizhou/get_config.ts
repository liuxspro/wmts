/**
 * 贵州省天地图历史影像配置
 * https://guizhou.tianditu.gov.cn/tdtoperation/specialConfiguration/historyScreenage?code=52&flag=guizhou
 *
 * 列表接口返回各期 ArcGIS MapServer WMTS 服务，瓦片服务托管在 gzimageservice.cn，
 * 访问 GetCapabilities 与 GetTile 均需携带 Referer: https://guizhou.tianditu.gov.cn/
 * 及站点 config.js 中的 yxtc_key。
 */

const CONFIG_URL =
  "https://guizhou.tianditu.gov.cn/tdtoperation/specialConfiguration/historyScreenage?code=52&flag=guizhou";
const SITE_CONFIG_JS_URL = "https://guizhou.tianditu.gov.cn/config.js";
const REFERER = "https://guizhou.tianditu.gov.cn/";
const DEFAULT_KEY = "636a4efd37d24a0cad0beb93a3afd3ab";

/** 贵州省默认外接范围（用于单个图层 GetCapabilities 失败时的兜底） */
const DEFAULT_BBOX: [number, number, number, number] = [
  103.5026,
  24.5768,
  109.6408,
  29.2341,
];

interface HistoryScreenageItem {
  id: number;
  servername: string;
  serverurl: string | null;
  type: string;
  layerId: string | null;
}

export interface GuizhouMap {
  /** 图层名，如 2026年上半年影像 */
  name: string;
  /** WMTS 图层标识 */
  layer: string;
  /** WMTS 服务地址，不含 KVP 参数 */
  url: string;
  /** 天地图使用的瓦片矩阵集 */
  matrixSet: string;
  /** [minx, miny, maxx, maxy] */
  bbox: [number, number, number, number];
  /** ArcGIS WMTS 服务鉴权 key */
  key: string;
}

async function fetch_site_key(): Promise<string> {
  try {
    const res = await fetch(SITE_CONFIG_JS_URL, {
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) {
      const text = await res.text();
      const match = text.match(/yxtc_key\s*=\s*"([^"]+)"/);
      if (match?.[1]) return match[1];
    }
  } catch {
    // 获取站点脚本失败时回退到已知 key
  }
  return DEFAULT_KEY;
}

async function parse_capabilities(
  item: HistoryScreenageItem,
  url: string,
  key: string,
): Promise<GuizhouMap> {
  let layer = item.layerId ?? "";
  let matrixSet = "default";
  let bbox: [number, number, number, number] = DEFAULT_BBOX;

  try {
    const capUrl = `${url}?key=${key}&service=WMTS&request=GetCapabilities`;
    const res = await fetch(capUrl, {
      headers: { Referer: REFERER },
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) {
      const xml = await res.text();
      const layerMatch = xml.match(
        /<Layer>[\s\S]*?<ows:Identifier>([^<]+)<\/ows:Identifier>/,
      );
      const matrixMatch = xml.match(
        /<TileMatrixSetLink>\s*<TileMatrixSet>([^<]+)<\/TileMatrixSet>/,
      );
      const bboxMatch = xml.match(
        /<ows:WGS84BoundingBox[^>]*>\s*<ows:LowerCorner>([^<\s]+)\s+([^<\s]+)<\/ows:LowerCorner>\s*<ows:UpperCorner>([^<\s]+)\s+([^<\s]+)<\/ows:UpperCorner>/,
      );
      if (layerMatch?.[1]) layer = layerMatch[1];
      if (matrixMatch?.[1]) matrixSet = matrixMatch[1];
      if (bboxMatch) {
        const parsed: [number, number, number, number] = [
          Number(bboxMatch[1]),
          Number(bboxMatch[2]),
          Number(bboxMatch[3]),
          Number(bboxMatch[4]),
        ];
        if (parsed.every(Number.isFinite) && parsed[0] < parsed[2] && parsed[1] < parsed[3]) {
          bbox = parsed;
        }
      }
    }
  } catch {
    // 单个图层 GetCapabilities 失败时使用列表字段与默认范围兜底
  }

  return {
    name: item.servername.trim(),
    layer,
    url,
    matrixSet,
    bbox,
    key,
  };
}

export async function getConfig(): Promise<GuizhouMap[]> {
  const [key, response] = await Promise.all([
    fetch_site_key(),
    fetch(CONFIG_URL, {
      signal: AbortSignal.timeout(10_000),
    }),
  ]);
  if (!response.ok) {
    throw new Error(`获取贵州配置失败: HTTP ${response.status}`);
  }
  const json = await response.json();
  const items: HistoryScreenageItem[] = (json.data ?? []).filter(
    (item: HistoryScreenageItem) => item.type === "WMTS" && Boolean(item.serverurl),
  );

  return Promise.all(
    items.map((item) => parse_capabilities(item, item.serverurl!, key)),
  );
}
