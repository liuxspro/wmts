/**
 * 能力文档地址
 * https://igss.cgs.gov.cn:6160/igs/rest/ogc/qg50w_20210416_F7qGy9A7/WMTSServer/1.0.0/WMTSCapabilities.xml?tk=您的token
 * 瓦片URL
 * KVP 方式
 * https://igss.cgs.gov.cn:6160/igs/rest/ogc/{LayerId}/WMTSServer?
 * tk={tk}&Width=256&Height=256&layer={LayerId}&style=default&tilematrixset=EPSG%3A4326_{LayerId}_028mm_GB
 * &Service=WMTS&Request=GetTile&Version=1.0.0&Format=image%2Fpng&TileMatrix={z}&TileCol={x}&TileRow={y}
 * REST 方式
 * https://igss.cgs.gov.cn:6160/igs/rest/ogc/{LayerId}/WMTSServer/1.0.0/{LayerId}/default/EPSG%3A4326_{LayerId}_028mm_GB/{z}/{y}/{x}.png?tk={tk}
 *
 * 注意申请 tk 的类型要为“客户端”
 * QGIS 默认的 User-Agent 为`Mozilla/5.0 QGIS/34200/Windows 11 Version 2009`
 * 既不是浏览器端（还需要包含Chrome），也不是服务端（不能包含Mozilla）
 *
 * 注意地质云的瓦片矩阵集的z比正常少1 {z-1}
 */

import { Capabilities, MapLayer, Service } from "@liuxspro/capgen";
import { world_crs84_quad_less } from "@liuxspro/capgen/default";
import type { BBox } from "@liuxspro/geo";

const china_bbox: BBox = [
  [73.49895477, 3.83254099], // 西南角 (LowerCorner)
  [135.08738708, 53.55849838], // 东北角 (UpperCorner)
];

export const service: Service = {
  title: "地质云 GeoCloud",
  abstract: "地质云 GeoCloud 服务 By liuxspro@gmail.com",
  keywords: ["地质云", "GeoCloud"],
};

const layers = {
  qg250w_20210416_ZAZSeOGX: "全国 1:250 万地质图", // 最大 16 级（17）
  qg150w_20210416_BIwqE0wU: "全国 1:150 万地质图", // 最大 14 级（15）
  全国100万地质图_20210330_rpam5kdJ: "全国 1:100 万地质图", // 最大 11 级（12）
  qg50w_20210416_F7qGy9A7: "全国 1:50 万地质图", // 最大 13 级（14）
  qg20_20210401_FCnDDRJd: "全国 1:20 万地质图", // 最大 14 级（15）
};

export const geocloud_layers: MapLayer[] = [];

Object.entries(layers).forEach(([key, value]) => {
  const HOST = "https://igss.cgs.gov.cn:6160";
  // 100 万地质图的中文名称会导致在 arcmap 中无法加载瓦片
  // 进行 URL 编码后方可以正常加载
  // id 仍然为未编码的名称 否则 QGIS 无法加载
  const ekey = encodeURIComponent(key);
  const url =
    `${HOST}/igs/rest/ogc/${ekey}/WMTSServer?Width=256&Height=256&layer=${ekey}&style=default&tilematrixset=EPSG%3A4326_${ekey}_028mm_GB&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image%2Fpng&TileMatrix={z}&TileCol={x}&TileRow={y}`;
  geocloud_layers.push(
    new MapLayer(
      value,
      value,
      key,
      china_bbox,
      world_crs84_quad_less.clone().setZoom(2, 15),
      url,
      "image/png",
    ),
  );
});

export const cap = new Capabilities(service, geocloud_layers);

export function geocloud_cap(token: string) {
  return new Capabilities(
    service,
    geocloud_layers.map((layer) => {
      layer.set_token("tk", token);
      return layer;
    }),
  ).xml;
}
