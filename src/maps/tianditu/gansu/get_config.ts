/**
 * 甘肃省天地图多时相历史影像配置
 * https://gansu.tianditu.gov.cn/map/index.html?mode=1
 *
 * 通过 selectbyfilter 获取全部历史影像服务（排除 ImageNote 注记层），
 * 接口中 tileGridExtent 为全球范围，此处统一使用甘肃省外接矩形约束图层边界。
 */

const url =
  "https://gansu.tianditu.gov.cn/client/tdt/platformmaintenance/imagemultitemporal/selectbyfilter";

/**
 * 实测最大层级修正表：
 * 源服务普遍虚报 endLevel（如 20 或 18），实际 2m 季度影像仅缓存至 16 级、
 * 2023 年第三季度分幅影像缓存至 17 级、2000 年影像缓存至 15 级。
 * 未列出的图层以 min(18, endLevel) 为准（实测全源最高 18 级，19 级起均为空图）。
 */
const max_zoom_overrides: Record<string, number> = {
  "2000year_img_c": 15,
  "img2023_03ff": 17,
  "img2026_02": 16,
  "img2026_01": 16,
  "img2025_04": 16,
  "img2025_03": 16,
  "img2025_02": 16,
  "img2025_01": 16,
  "img2024_04": 16,
  "img2024_03": 16,
  "img2024_02": 16,
  "img2023_02ff": 16,
  "img_c_202401": 16,
  "img_c_202304": 16,
  "img_c_202303": 16,
  "img_c_202302": 16,
};

interface ServiceSource {
  epsg: string | null;
  wmtsUrl: string | null;
  serviceName: string | null;
  matrixSetName: string | null;
  formatName: string | null;
}

interface FilterImageRecord {
  name: string;
  serviceType: string;
  releaseTime: string;
  startLevel: number | null;
  endLevel: number | null;
  serviceSource: ServiceSource | null;
}

export interface GansuMap {
  /** 图层名，如 甘肃省2026年0.8m影像 */
  name: string;
  /** 时间节点标识，如 202608、2026 */
  releaseTime: string;
  /** WMTS 图层标识，如 img2026_08 */
  layer: string;
  /** WMTS 服务地址（已去除末尾 ?），不含 KVP 参数 */
  url: string;
  /** 天地图使用的瓦片矩阵集，均为 default028mm */
  matrixSet: string;
  /** 最小层级（≥1） */
  minZoom: number;
  /** 最大层级（≤18） */
  maxZoom: number;
}

export async function getConfig(): Promise<GansuMap[]> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      useId: false,
      id: null,
      useIds: false,
      ids: [],
      useFuzzyName: false,
      fuzzyName: null,
      useServiceType: false,
      serviceType: null,
      useServiceTypes: true,
      serviceTypes: ["Image", "ImageNote"],
      useServiceFormat: false,
      serviceFormat: null,
      useReleaseTime: false,
      releaseTime: null,
      useServiceDimension: false,
      serviceDimension: null,
      useServiceDimensions: false,
      serviceDimensions: [],
      useSort: false,
      sort: null,
      sourceFilters: [],
      useSourceFilters: true,
      usePagination: false,
      paginationStart: 0,
      paginationCount: 200,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`获取甘肃配置失败: HTTP ${response.status}`);
  }
  const json = await response.json();
  const records: FilterImageRecord[] = json.data?.filterImages ?? [];

  const seen = new Set<string>();
  const maps: GansuMap[] = [];
  for (const record of records) {
    const source = record.serviceSource;
    if (record.serviceType !== "Image" || !source?.wmtsUrl || !source?.serviceName) {
      continue;
    }
    // TDTGS影像（img_c_TDTGS）服务端无瓦片数据，跳过
    if (source.serviceName === "img_c_TDTGS") continue;
    if (seen.has(source.serviceName)) continue;
    seen.add(source.serviceName);

    const minZoom = Math.max(1, record.startLevel ?? 1);
    const defaultMax = Math.min(18, record.endLevel ?? 18);
    const overrideMax = max_zoom_overrides[source.serviceName];
    const maxZoom = Math.max(
      minZoom,
      overrideMax !== undefined ? Math.min(defaultMax, overrideMax) : defaultMax,
    );

    maps.push({
      name: record.name.trim(),
      releaseTime: record.releaseTime,
      layer: source.serviceName,
      url: source.wmtsUrl.replace(/\?$/, ""),
      matrixSet: source.matrixSetName ?? "default028mm",
      minZoom,
      maxZoom,
    });
  }

  return maps;
}
