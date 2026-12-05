-- Seed Categories for BlocoreX Pekanbaru Pilot
insert into public.categories (slug, name, description, icon_name, accent_hex, tint_hex)
values
  ('pendidikan', 'Pendidikan', 'Belajar bersama lebih bermakna', 'GraduationCap', '#0B63F6', '#EFF6FF'),
  ('lingkungan', 'Lingkungan', 'Untuk bumi yang lebih hijau', 'Leaf', '#10B981', '#ECFDF5'),
  ('sosial', 'Sosial', 'Berbagi dan peduli bersama', 'Users', '#0284C7', '#F0F9FF'),
  ('teknologi', 'Teknologi', 'Berinovasi bersama', 'Code2', '#2563EB', '#EFF6FF'),
  ('seni-budaya', 'Seni & Budaya', 'Lestarikan budaya kita', 'Palette', '#D97706', '#FFFBEB'),
  ('kesehatan', 'Kesehatan', 'Hidup sehat dan bugar bersama', 'HeartPulse', '#E11D48', '#FFF1F2'),
  ('kewirausahaan', 'Kewirausahaan', 'Berkembang bersama', 'Briefcase', '#0F52BA', '#EFF6FF'),
  ('relawan', 'Relawan', 'Aksi nyata untuk sesama', 'HandHeart', '#0891B2', '#ECFEFF')
on conflict (slug) do nothing;
