const request = require("supertest");
const app = require("../index");
const db = require("../models");
const router = require("../routes/api");
const openapi = require("../docs/openapi");

afterAll(() => db.sequelize.close());

test("semua endpoint di router tercatat di dokumentasi", () => {
    const diRouter = router.stack
        .filter((layer) => layer.route)
        .flatMap((layer) => Object.keys(layer.route.methods)
            .map((method) => `${method} ${layer.route.path.replace(/:(\w+)/g, "{$1}")}`));
    const diDokumentasi = Object.entries(openapi.paths)
        .flatMap(([path, methods]) => Object.keys(methods).map((method) => `${method} ${path}`));

    expect(diDokumentasi.sort()).toEqual(diRouter.sort());
});

test("semua $ref di dokumentasi mengarah ke schema yang ada", () => {
    const semuaRef = JSON.stringify(openapi).match(/#\/components\/schemas\/\w+/g);
    for (const ref of semuaRef) {
        expect(openapi.components.schemas).toHaveProperty(ref.split("/").pop());
    }
});

test("Swagger UI dan health check dapat dibuka tanpa login", async () => {
    expect((await request(app).get("/api-docs")).text).toContain("SwaggerUIBundle");
    expect((await request(app).get("/openapi.json")).body.openapi).toBe("3.0.3");
    expect((await request(app).get("/health")).status).toBe(200);
});
