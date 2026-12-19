/**
 * 天地图 贵州 多时相历史影像
 * https://guizhou.tianditu.gov.cn/tdtoperation/specialConfiguration/historyScreenage?code=52&flag=guizhou
 *
 * 源服务为 ArcGIS MapServer WMTS，矩阵集 default 使用 OGC 0.28mm 基准的
 * EPSG:4490/4326 平方度网格，与 capgen 的 cgcs2000_quad（1~18 级）一致；
 * 服务端声明至 20 级，实测 19 级起为空瓦片，因此使用默认 1~18 级。
 *
 * 注意：访问 gzimageservice.cn 瓦片必须携带 Referer: https://guizhou.tianditu.gov.cn/
 * 因此不并入省级合集（collection.ts）。
 */

import guizhou_maps from "./guizhou.json" with { type: "json" };
import { Capabilities, MapLayer, Service } from "@liuxspro/capgen";
import { cgcs2000_quad } from "@liuxspro/capgen/default";
import type { BBox } from "@liuxspro/geo";

// 贵州省外围约束范围，用于防止单个图层声明全球范围
const guizhou_bbox: BBox = [
  [103.0, 24.0],
  [110.3, 29.7],
];

export const guizhou_layers = guizhou_maps.map((map) => {
  const bbox: BBox = [
    [
      Math.max(map.bbox[0], guizhou_bbox[0][0]),
      Math.max(map.bbox[1], guizhou_bbox[0][1]),
    ],
    [
      Math.min(map.bbox[2], guizhou_bbox[1][0]),
      Math.min(map.bbox[3], guizhou_bbox[1][1]),
    ],
  ];
  const url =
    `${map.url}?key=${map.key}&layer=${map.layer}&style=default&tilematrixset=${map.matrixSet}` +
    `&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/jpeg` +
    `&TileMatrix={z}&TileCol={x}&TileRow={y}`;

  return new MapLayer(
    `贵州 ${map.name}`,
    `贵州 ${map.name}`,
    `guizhou_${map.layer}`,
    bbox,
    cgcs2000_quad,
    url,
    "image/jpeg",
  );
});

export const service: Service = {
  title: "天地图 贵州",
  abstract: "天地图 贵州 历史影像（访问瓦片需添加 Referer: https://guizhou.tianditu.gov.cn/）",
  keywords: ["天地图", "贵州", "历史影像"],
};

const cap = new Capabilities(service, guizhou_layers).xml;
export default cap;
