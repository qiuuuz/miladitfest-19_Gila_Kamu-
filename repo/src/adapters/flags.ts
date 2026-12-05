export const flags = {
  scene3D: process.env.NEXT_PUBLIC_FLAG_SCENE_3D !== "false",
  supabaseLive: Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ),
} as const;
