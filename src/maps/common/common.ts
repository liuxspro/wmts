import common_maps from "./common.json" with { type: "json" };

import { Capabilities, MapLayer, Service } from "@liuxspro/capgen";
import { mercator_bbox, web_mercator_quad } from "@liuxspro/capgen/default";

interface CommonLayer {
  id: string;
  name: string;
  url: string;
  format?: string;
  abstract?: string;
  min_zoom?: number;
  max_zoom?: number;
}

interface CommonProvider {
  service: Service;
  layers: CommonLayer[];
}

const providers: Record<string, CommonProvider> = common_maps;

const to_layer = (map: CommonLayer) => {
  return new MapLayer(
    map.name,
    map.abstract ?? map.name,
    map.id,
    mercator_bbox,
    web_mercator_quad.setZoom(map.min_zoom ?? 0, map.max_zoom ?? 18),
    map.url,
    map.format ?? "image/png",
  );
};

export const layers_by_provider: Record<string, MapLayer[]> = Object
  .fromEntries(
    Object.entries(providers).map(([key, provider]) => [
      key,
      provider.layers.map(to_layer),
    ]),
  );

// 所有 provider 的图层合集，供 collection.ts 使用
export const layers: MapLayer[] = Object.values(layers_by_provider).flat();

// 按 provider 生成的 capabilities，供 maps.ts 生成 dist/*.xml
export const capabilities: Record<string, string> = Object.fromEntries(
  Object.entries(providers).map(([key, provider]) => [
    key,
    new Capabilities(provider.service, layers_by_provider[key]).xml,
  ]),
);

const service: Service = {
  title: "Collection of Basemaps",
  abstract:
    "本服务提供常用 XYZ 格式地图瓦片合集，通过标准 WMTS 接口发布，支持各类 GIS 平台调用。by liuxspro@gmail.com",
  keywords: ["XYZ", "basemaps"],
};

const cap = new Capabilities(service, layers).xml;

export default cap;
