import { afterEach, expect, test, vi } from "vitest";
import { dataDirectory, linkedDirectory } from "./service";

afterEach(() => vi.unstubAllEnvs());

test("Worklane uses its own directories even when upstream overrides are present", () => {
  vi.stubEnv("PASEO_HOME", "/fixture/home");
  vi.stubEnv("FLOWLY_DATA_DIR", "/fixture/flowly-data");
  vi.stubEnv("FLOWLY_LINKED_DIR", "/fixture/flowly-links");
  vi.stubEnv("ULTRA_KANBAN_DATA_DIR", "/fixture/legacy-data");
  vi.stubEnv("ULTRA_KANBAN_LINKED_DIR", "/fixture/legacy-links");
  vi.stubEnv("WORKLANE_DATA_DIR", "");
  vi.stubEnv("WORKLANE_LINKED_DIR", "");
  expect(dataDirectory()).toBe("/fixture/home/plugin-data/worklane");
  expect(linkedDirectory()).toBe("/fixture/home/plugin-data/worklane/projects");

  vi.stubEnv("WORKLANE_DATA_DIR", "/fixture/worklane-data");
  expect(dataDirectory()).toBe("/fixture/worklane-data");
  expect(linkedDirectory()).toBe("/fixture/worklane-data/projects");

  vi.stubEnv("WORKLANE_LINKED_DIR", "/fixture/worklane-links");
  expect(linkedDirectory()).toBe("/fixture/worklane-links");
});
