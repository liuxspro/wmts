/**
 * 辽宁省天地图历史影像配置
 * https://liaoning.tianditu.gov.cn/
 *
 * 列表接口返回全部地图服务（含三维、FeatureServer 等），这里只保留
 * serviceType 为 TileLayer 的切片图层，并按 serviceAddress 去重
 * （接口里同一服务会重复出现，个别名称还带前缀空白）。
 *
 * 注意缓存层级：影像图层的 level 与标准平方度网格一致；矢量图、地势图的缓存
 * 从标准 1 级开始编号（ArcGIS level 0 对应 z=1），需要整体偏移一级。
 * 地势图实测只缓存到 ArcGIS level 10，对应 z=11。
 */

const url = "https://liaoning.tianditu.gov.cn/tiandituServer/api/services/name";

interface ServiceRecord {
  serviceName: string;
  serviceType: string;
  serviceAddress: string;
  serviceCoordinateSystem: string;
  serviceCategory: string;
  thumbnail?: string;
}

export interface LiaoningMap {
  /** 图层名 */
  name: string;
  /** 瓦片服务根地址，模板为 <url>/tile/{z}/{y}/{x}?blankTile=false */
  url: string;
  /** 源服务坐标系：4490 用 cgcs2000_quad，3857 用 web_mercator_quad */
  crs: "4490" | "3857";
  /** 缓存层级与标准网格的偏移：影像为 0，矢量图、地势图为 1 */
  levelOffset: number;
  /** 实测可用的最大层级（标准网格下的 z） */
  maxZoom: number;
}

/** 按名称里的年份、月份排序，新的影像排在前面 */
function sort_key(name: string): number {
  const match = name.match(/(\d{4})年(?:(\d{1,2})月)?/);
  if (!match) return 0;
  return Number(match[1]) * 100 + Number(match[2] ?? 0);
}

export async function getConfig(): Promise<LiaoningMap[]> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      accept: "application/json, text/plain, */*",
      "content-type": "application/json;charset=UTF-8",
      // 缺少 UA / Referer 时接口返回 403
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36",
      Referer: "https://liaoning.tianditu.gov.cn/",
    },
    body: JSON.stringify({ serviceName: "", serviceType: "" }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) {
    throw new Error(`获取辽宁配置失败: HTTP ${response.status}`);
  }
  const data = await response.json();
  const records: ServiceRecord[] = data.data ?? [];

  const seen = new Set<string>();
  const maps: LiaoningMap[] = [];
  for (const record of records) {
    if (record.serviceType !== "TileLayer") continue;
    const category = record.serviceCategory ?? "";
    const is_imagery = category.includes("影像");
    const is_vector = category.includes("矢量");
    const is_terrain = category.includes("地势");
    if (!is_imagery && !is_vector && !is_terrain) continue;
    const crs = record.serviceCoordinateSystem;
    if (crs !== "4490" && crs !== "3857") continue;
    if (!record.serviceAddress || seen.has(record.serviceAddress)) continue;
    seen.add(record.serviceAddress);

    maps.push({
      name: record.serviceName.trim(),
      url: record.serviceAddress,
      crs,
      levelOffset: is_imagery ? 0 : 1,
      maxZoom: is_terrain ? 11 : 18,
    });
  }

  return maps.sort((a, b) => sort_key(b.name) - sort_key(a.name));
}
