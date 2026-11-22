/**
 * 天地图 辽宁 多时相历史影像
 * https://liaoning.tianditu.gov.cn/
 *
 * 列表接口返回的是 ArcGIS MapServer 切片服务，瓦片路径为
 * <serviceAddress>/tile/{z}/{y}/{x}?blankTile=false。
 * 绝大多数服务为 EPSG:4490（平方度网格），少数“墨卡托”版本为 EPSG:3857，
 * 分别对应 capgen 的 cgcs2000_quad 与 web_mercator_quad。
 *
 * 矢量图、地势图的缓存层级整体比标准网格少一级（ArcGIS level 0 = z 1），
 * 用 levelOffset 标记后改用标识减 1 的矩阵集。
 */

import liaoning_maps from "./liaoning.json" with { type: "json" };
import { Capabilities, MapLayer, Service } from "@liuxspro/capgen";
import type { BBox } from "@liuxspro/geo";
import {
  cgcs2000_quad,
  cgcs2000_quad_less,
  web_mercator_quad,
} from "@liuxspro/capgen/default";

// 辽宁省范围，用于约束各图层边界
const liaoning_bbox: BBox = [
  [118.83, 38.6],
  [125.79, 43.5],
];

/** .../services/<name>/MapServer -> <name>，用作图层标识 */
function layer_id(url: string): string {
  const parts = url.replace(/\/$/, "").split("/");
  return parts[parts.length - 2];
}

export const liaoning_layers = liaoning_maps.map((map) => {
  const matrix = map.crs === "3857"
    ? web_mercator_quad
    : map.levelOffset === 0
    ? cgcs2000_quad.setZoom(1, map.maxZoom)
    : cgcs2000_quad_less.setZoom(1, map.maxZoom);

  return new MapLayer(
    map.name,
    map.name,
    `liaoning_${layer_id(map.url)}`,
    liaoning_bbox,
    matrix,
    `${map.url}/tile/{z}/{y}/{x}?blankTile=false`,
    map.name.includes("矢量") ? "image/png" : "image/jpeg",
  );
});

export const service: Service = {
  title: "天地图 辽宁",
  abstract: "天地图 辽宁 历史影像、矢量图与地势图",
  keywords: ["天地图", "辽宁", "历史影像"],
};

const cap = new Capabilities(service, liaoning_layers).xml;
export default cap;
