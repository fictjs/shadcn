import { expect, test } from "@playwright/test"

test("Create serves the same registry base and instructions on Node and static hosting", async ({ request }) => {
  const { presets } = await (await request.get("/r/config.json")).json()
  expect(presets.length).toBeGreaterThan(0)
  for (const { name } of presets) {
    const [dynamic, file, guide, saved] = await Promise.all([
      request.get("/init?preset=" + name), request.get("/r/presets/" + name + ".json"),
      request.get("/init/md?preset=" + name), request.get("/r/presets/" + name + ".md"),
    ])
    expect(await dynamic.json()).toEqual(await file.json())
    expect(guide.headers()["content-type"]).toContain("text/markdown")
    expect(await guide.text()).toEqual(await saved.text())
    expect(await guide.text()).toContain("fictcn apply " + (await file.json()).meta.preset)
  }
  const design = await (await request.get("/init?base=fict&preset=sera&rtl=true&only=theme")).json()
  expect(design.registryDependencies).toEqual([])
  expect(design.config).toEqual({ tailwind: { baseColor: "taupe" }, menuAccent: "subtle", menuColor: "default" })
  expect(design.cssVars.light["--fictcn-background"]).toMatch(/^oklch/)
  const markdown = await request.get("/init/md/?preset=sera&rtl=true&pointer=true&template=kit")
  expect(await markdown.text()).toContain("fictcn init --template kit --name my-app --preset b4xFeBLg4O --rtl --pointer")
  for (const endpoint of ["/init", "/init/md"]) {
    for (const query of ["", "preset=bad!", "preset=lyra&only=constructor", "preset=sera&rtl=1"]) {
      expect((await request.get(endpoint + "?" + query)).status()).toBe(400)
    }
  }
})
