import { Capabilities, MapLayer, Service } from "@liuxspro/capgen";
import {
  mercator_bbox,
  web_mercator_quad,
  web_mercator_quad_dpi96,
  world_crs84_quad,
  world_crs84_quad_dpi96,
} from "@liuxspro/capgen/default";

const debug_layer = new MapLayer(
  "测试瓦片 EPSG:3857",
  "显示图块的行列号",
  "debug3857",
  mercator_bbox,
  web_mercator_quad.clone().setZoom(0, 20),
  "https://service.liuxs.pro/tile/debug/{z}/{x}/{y}",
  "image/png",
);

const debug_layer_dpi96 = new MapLayer(
  "测试瓦片 EPSG:3857 DPI96",
  "显示图块的行列号",
  "debug3857dpi96",
  mercator_bbox,
  web_mercator_quad_dpi96.clone().setZoom(0, 20),
  "https://service.liuxs.pro/tile/debug/{z}/{x}/{y}",
  "image/png",
);

const debug_layer_4326 = new MapLayer(
  "测试瓦片 EPSG:4326",
  "显示图块的行列号",
  "debug4326",
  mercator_bbox,
  world_crs84_quad.clone().setZoom(1, 20),
  "https://service.liuxs.pro/tile/debug/{z}/{x}/{y}",
  "image/png",
);

const debug_layer_4326_dpi96 = new MapLayer(
  "测试瓦片 EPSG:4326 DPI96",
  "显示图块的行列号",
  "debug4326dpi96",
  mercator_bbox,
  world_crs84_quad_dpi96.clone().setZoom(1, 20),
  "https://service.liuxs.pro/tile/debug/{z}/{x}/{y}",
  "image/png",
);

const debug_layer_4326_quad = new MapLayer(
  "测试瓦片 EPSG:4326 Google Quadkey",
  "显示图块的 Quadkey",
  "debug4326quad",
  mercator_bbox,
  world_crs84_quad.clone(),
  "https://service.liuxs.pro/tile/debug/quad/{z}/{x}/{y}",
  "image/png",
);

const service: Service = {
  title: "Debug Tiles",
  abstract: "Debug Tiles",
  keywords: ["Debug"],
};

const debug = new Capabilities(
  service,
  [
    debug_layer,
    debug_layer_4326,
    debug_layer_dpi96,
    debug_layer_4326_dpi96,
    debug_layer_4326_quad,
  ],
).xml;

export default debug;
