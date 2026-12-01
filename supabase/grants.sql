-- صلاحيات الجداول (مشاريع سوبابيز الجديدة مابتديهاش تلقائي). الحماية الفعلية بتتم بسياسات RLS اللي فوق.
grant usage on schema public to anon, authenticated;
grant select on courses, lessons, announcements, homework, settings to anon;
grant select, insert, update, delete on profiles, courses, lessons, quizzes, codes, enrollments, progress, attempts, questions, announcements, homework, submissions, activity, settings to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke all on code_attempts from anon, authenticated;
