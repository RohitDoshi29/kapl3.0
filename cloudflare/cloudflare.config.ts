// Cloudflare Workers configuration reference for `cf` CLI
export default {
  name: "kapl3-api",
  main: "src/index.ts",
  compatibility_date: "2026-11-17",
  compatibility_flags: ["nodejs_compat"],
  observability: {
    enabled: true,
    logs: { enabled: true, head_sampling_rate: 1 },
    traces: { enabled: true, head_sampling_rate: 0.05 },
  },
  d1_databases: [
    {
      binding: "DB",
      database_name: "kapl-season3-db",
      database_id: "6268ff64-1160-481c-a825-12e5fe8ae024",
    },
  ],
  durable_objects: {
    bindings: [
      {
        name: "LIVE_HUB",
        class_name: "LiveSyncHub",
      },
    ],
  },
  migrations: [
    {
      tag: "v1",
      new_sqlite_classes: ["LiveSyncHub"],
    },
  ],
};
