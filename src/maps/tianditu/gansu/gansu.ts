/**
 * 天地图 甘肃 多时相历史影像
 * https://gansu.tianditu.gov.cn/map/index.html?mode=1
 *
 * 源服务为 EPSG:4326（default028mm，0.28mm 基准平方度网格），
 * 对应 capgen 的 world_crs84_quad（1~18 级，原点 [90, -180]）。
 * 声明 20 级的图层实测 19 级起均为空图，2m 季度影像仅缓存至 16 级、
 * 2023 年第三季度分幅影像至 17 级、2000 年影像至 15 级，按实测层级设置范围。
 */

import gansu_maps from "./gansu.json" with { type: "json" };
import { Capabilities, MapLayer, Service } from "@liuxspro/capgen";
import { world_crs84_quad } from "@liuxspro/capgen/default";
import type { BBox } from "@liuxspro/geo";

/** 甘肃省外接矩形 */
const gansu_bbox: BBox = [
  [92.33, 32.58],
  [108.72, 42.80],
];

/** 局部覆盖图层的边界修正（按 releaseTime 索引） */
const bbox_overrides: Record<string, BBox> = {
  "2000": [
    [103.546424, 36.006454],
    [103.970578, 36.201015],
  ],
};

export const gansu_layers = gansu_maps.map((map) => {
  const matrix = map.minZoom === 1 && map.maxZoom === 18
    ? world_crs84_quad
    : world_crs84_quad.clone().setZoom(map.minZoom, map.maxZoom);
  const url =
    `${map.url}?layer=${map.layer}&style=default&tilematrixset=${map.matrixSet}` +
    `&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image%2Fjpeg` +
    `&TileMatrix={z}&TileCol={x}&TileRow={y}`;

  return new MapLayer(
    map.name,
    map.name,
    map.releaseTime,
    bbox_overrides[map.releaseTime] ?? gansu_bbox,
    matrix,
    url,
    "image/jpeg",
  );
});

export const service: Service = {
  title: "天地图 甘肃",
  abstract: "天地图 甘肃 历史影像",
  keywords: ["天地图", "甘肃", "历史影像"],
};

const cap = new Capabilities(service, gansu_layers).xml;
export default cap;
