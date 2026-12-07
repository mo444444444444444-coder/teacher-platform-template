-- Backup: مشروع الاختبار teacher-arabic-academy-iso (txrodfvzcpjesjdggpyq)
-- تاريخ: 2026-12-07 — نسخة كاملة من السكيما والسياسات قبل الـPause
-- الاسترجاع: افتح المشروع من Supabase ثم شغّل هذا الملف كامل.

-- ===== الجداول =====
--   activity
--   announcements
--   attempts
--   attendance
--   certificates
--   code_attempts
--   codes
--   courses
--   enrollments
--   homework
--   lesson_comments
--   lessons
--   orders
--   owner_claim
--   payment_requests
--   products
--   profiles
--   progress
--   questions
--   quiz_sessions
--   quizzes
--   settings
--   staff
--   submissions
--   user_sessions

-- ===== الأعمدة =====
-- activity.id bigint NOT NULL nextval('activity_id_seq'::regclass)
-- activity.student_id uuid NULL 
-- activity.lesson_id uuid NULL 
-- activity.at timestamp with time zone NULL now()
-- announcements.id uuid NOT NULL gen_random_uuid()
-- announcements.text text NULL 
-- announcements.link text NULL ''::text
-- announcements.at timestamp with time zone NULL now()
-- attempts.id uuid NOT NULL gen_random_uuid()
-- attempts.student_id uuid NULL 
-- attempts.quiz_id uuid NULL 
-- attempts.score integer NULL 
-- attempts.total integer NULL 
-- attempts.at timestamp with time zone NULL now()
-- attendance.id uuid NOT NULL gen_random_uuid()
-- attendance.course_id uuid NULL 
-- attendance.student_id uuid NULL 
-- attendance.day date NOT NULL 
-- attendance.status text NOT NULL 
-- attendance.note text NULL ''::text
-- certificates.code text NOT NULL 
-- certificates.student_id uuid NULL 
-- certificates.course_id uuid NULL 
-- certificates.issued_at timestamp with time zone NULL now()
-- code_attempts.user_id uuid NULL 
-- code_attempts.at timestamp with time zone NULL now()
-- codes.code text NOT NULL 
-- codes.course_id uuid NULL 
-- codes.used_by uuid NULL 
-- codes.used_at timestamp with time zone NULL 
-- codes.created_at timestamp with time zone NULL now()
-- codes.days integer NULL 
-- codes.valid_until timestamp with time zone NULL 
-- codes.extra_courses ARRAY NOT NULL '{}'::uuid[]
-- courses.id uuid NOT NULL gen_random_uuid()
-- courses.title text NOT NULL 
-- courses.descr text NULL ''::text
-- courses.grade text NULL 
-- courses.subject text NULL 
-- courses.price text NULL ''::text
-- courses.old_price text NULL ''::text
-- courses.month text NULL ''::text
-- courses.starts date NULL 
-- courses.is_free boolean NULL false
-- courses.ord integer NULL 0
-- enrollments.student_id uuid NOT NULL 
-- enrollments.course_id uuid NOT NULL 
-- enrollments.expires_at timestamp with time zone NULL 
-- enrollments.granted_at timestamp with time zone NULL now()
-- homework.id uuid NOT NULL gen_random_uuid()
-- homework.course_id uuid NULL 
-- homework.title text NULL 
-- homework.descr text NULL 
-- homework.due text NULL 
-- homework.at timestamp with time zone NULL now()
-- lesson_comments.id uuid NOT NULL gen_random_uuid()
-- lesson_comments.lesson_id uuid NULL 
-- lesson_comments.student_id uuid NULL 
-- lesson_comments.parent_id uuid NULL 
-- lesson_comments.body text NOT NULL 
-- lesson_comments.hidden boolean NOT NULL false
-- lesson_comments.created_at timestamp with time zone NULL now()
-- lessons.id uuid NOT NULL gen_random_uuid()
-- lessons.course_id uuid NULL 
-- lessons.title text NOT NULL 
-- lessons.video text NULL ''::text
-- lessons.pdf_url text NULL ''::text
-- lessons.notes text NULL ''::text
-- lessons.ord integer NULL 0
-- lessons.free boolean NULL false
-- lessons.file_path text NULL ''::text
-- orders.id uuid NOT NULL gen_random_uuid()
-- orders.student_id uuid NULL 
-- orders.product_id uuid NULL 
-- orders.phone text NULL ''::text
-- orders.address text NULL ''::text
-- orders.note text NULL ''::text
-- orders.status text NOT NULL 'new'::text
-- orders.created_at timestamp with time zone NULL now()
-- owner_claim.phone text NOT NULL 
-- payment_requests.id uuid NOT NULL gen_random_uuid()
-- payment_requests.student_id uuid NULL 
-- payment_requests.course_id uuid NULL 
-- payment_requests.amount text NULL ''::text
-- payment_requests.reference text NULL ''::text
-- payment_requests.note text NULL ''::text
-- payment_requests.status text NOT NULL 'pending'::text
-- payment_requests.created_at timestamp with time zone NULL now()
-- payment_requests.decided_at timestamp with time zone NULL 
-- products.id uuid NOT NULL gen_random_uuid()
-- products.title text NOT NULL 
-- products.descr text NULL ''::text
-- products.price text NULL ''::text
-- products.image text NULL ''::text
-- products.active boolean NOT NULL true
-- products.ord integer NULL 0
-- products.created_at timestamp with time zone NULL now()
-- profiles.id uuid NOT NULL 
-- profiles.name text NOT NULL 
-- profiles.phone text NULL 
-- profiles.is_teacher boolean NOT NULL false
-- profiles.parent_token text NOT NULL replace((gen_random_uuid())::text, '-'::text, ''::text)
-- profiles.created_at timestamp with time zone NULL now()
-- profiles.parent_phone text NULL ''::text
-- profiles.grade text NULL ''::text
-- profiles.governorate text NULL ''::text
-- progress.student_id uuid NOT NULL 
-- progress.lesson_id uuid NOT NULL 
-- progress.at timestamp with time zone NULL now()
-- questions.id uuid NOT NULL gen_random_uuid()
-- questions.student_id uuid NULL 
-- questions.lesson_id uuid NULL 
-- questions.text text NULL 
-- questions.answer text NULL ''::text
-- questions.at timestamp with time zone NULL now()
-- quiz_sessions.id uuid NOT NULL gen_random_uuid()
-- quiz_sessions.quiz_id uuid NULL 
-- quiz_sessions.student_id uuid NULL 
-- quiz_sessions.qidx ARRAY NOT NULL 
-- quiz_sessions.perms jsonb NOT NULL 
-- quiz_sessions.started_at timestamp with time zone NULL now()
-- quiz_sessions.submitted_at timestamp with time zone NULL 
-- quiz_sessions.score integer NULL 
-- quiz_sessions.total integer NULL 
-- quizzes.id uuid NOT NULL gen_random_uuid()
-- quizzes.course_id uuid NULL 
-- quizzes.lesson_id uuid NULL 
-- quizzes.title text NOT NULL 
-- quizzes.minutes integer NULL 0
-- quizzes.opens_at timestamp with time zone NULL 
-- quizzes.closes_at timestamp with time zone NULL 
-- quizzes.questions jsonb NOT NULL '[]'::jsonb
-- quizzes.max_attempts integer NOT NULL 0
-- quizzes.pass_mark integer NOT NULL 0
-- quizzes.bank_size integer NOT NULL 0
-- settings.id integer NOT NULL 1
-- settings.data jsonb NOT NULL '{}'::jsonb
-- staff.user_id uuid NOT NULL 
-- staff.role text NOT NULL 
-- staff.added_at timestamp with time zone NULL now()
-- submissions.id uuid NOT NULL gen_random_uuid()
-- submissions.student_id uuid NULL 
-- submissions.homework_id uuid NULL 
-- submissions.text text NULL 
-- submissions.grade text NULL ''::text
-- submissions.comment text NULL ''::text
-- submissions.at timestamp with time zone NULL now()
-- submissions.file_path text NULL ''::text
-- user_sessions.user_id uuid NOT NULL 
-- user_sessions.session_key text NOT NULL 
-- user_sessions.updated_at timestamp with time zone NULL now()

-- ===== القيود (PK/FK/CHECK/UNIQUE) =====
ALTER TABLE public.activity ADD CONSTRAINT activity_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE;
ALTER TABLE public.activity ADD CONSTRAINT activity_pkey PRIMARY KEY (id);
ALTER TABLE public.activity ADD CONSTRAINT activity_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.announcements ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);
ALTER TABLE public.attempts ADD CONSTRAINT attempts_pkey PRIMARY KEY (id);
ALTER TABLE public.attempts ADD CONSTRAINT attempts_quiz_id_fkey FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE;
ALTER TABLE public.attempts ADD CONSTRAINT attempts_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.attendance ADD CONSTRAINT attendance_course_id_fkey FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE public.attendance ADD CONSTRAINT attendance_course_id_student_id_day_key UNIQUE (course_id, student_id, day);
ALTER TABLE public.attendance ADD CONSTRAINT attendance_pkey PRIMARY KEY (id);
ALTER TABLE public.attendance ADD CONSTRAINT attendance_status_check CHECK ((status = ANY (ARRAY['present'::text, 'late'::text, 'absent'::text])));
ALTER TABLE public.attendance ADD CONSTRAINT attendance_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.certificates ADD CONSTRAINT certificates_course_id_fkey FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE public.certificates ADD CONSTRAINT certificates_pkey PRIMARY KEY (code);
ALTER TABLE public.certificates ADD CONSTRAINT certificates_student_id_course_id_key UNIQUE (student_id, course_id);
ALTER TABLE public.certificates ADD CONSTRAINT certificates_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.codes ADD CONSTRAINT codes_course_id_fkey FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE public.codes ADD CONSTRAINT codes_pkey PRIMARY KEY (code);
ALTER TABLE public.codes ADD CONSTRAINT codes_used_by_fkey FOREIGN KEY (used_by) REFERENCES profiles(id);
ALTER TABLE public.courses ADD CONSTRAINT courses_pkey PRIMARY KEY (id);
ALTER TABLE public.enrollments ADD CONSTRAINT enrollments_course_id_fkey FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE public.enrollments ADD CONSTRAINT enrollments_pkey PRIMARY KEY (student_id, course_id);
ALTER TABLE public.enrollments ADD CONSTRAINT enrollments_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.homework ADD CONSTRAINT homework_course_id_fkey FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE public.homework ADD CONSTRAINT homework_pkey PRIMARY KEY (id);
ALTER TABLE public.lesson_comments ADD CONSTRAINT lesson_comments_body_check CHECK (((length(body) >= 1) AND (length(body) <= 500)));
ALTER TABLE public.lesson_comments ADD CONSTRAINT lesson_comments_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE;
ALTER TABLE public.lesson_comments ADD CONSTRAINT lesson_comments_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES lesson_comments(id) ON DELETE CASCADE;
ALTER TABLE public.lesson_comments ADD CONSTRAINT lesson_comments_pkey PRIMARY KEY (id);
ALTER TABLE public.lesson_comments ADD CONSTRAINT lesson_comments_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.lessons ADD CONSTRAINT lessons_course_id_fkey FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE public.lessons ADD CONSTRAINT lessons_pkey PRIMARY KEY (id);
ALTER TABLE public.orders ADD CONSTRAINT orders_pkey PRIMARY KEY (id);
ALTER TABLE public.orders ADD CONSTRAINT orders_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;
ALTER TABLE public.orders ADD CONSTRAINT orders_status_check CHECK ((status = ANY (ARRAY['new'::text, 'confirmed'::text, 'delivered'::text, 'cancelled'::text])));
ALTER TABLE public.orders ADD CONSTRAINT orders_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.owner_claim ADD CONSTRAINT owner_claim_pkey PRIMARY KEY (phone);
ALTER TABLE public.payment_requests ADD CONSTRAINT payment_requests_course_id_fkey FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE public.payment_requests ADD CONSTRAINT payment_requests_pkey PRIMARY KEY (id);
ALTER TABLE public.payment_requests ADD CONSTRAINT payment_requests_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])));
ALTER TABLE public.payment_requests ADD CONSTRAINT payment_requests_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.products ADD CONSTRAINT products_pkey PRIMARY KEY (id);
ALTER TABLE public.profiles ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_phone_key UNIQUE (phone);
ALTER TABLE public.profiles ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);
ALTER TABLE public.progress ADD CONSTRAINT progress_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE;
ALTER TABLE public.progress ADD CONSTRAINT progress_pkey PRIMARY KEY (student_id, lesson_id);
ALTER TABLE public.progress ADD CONSTRAINT progress_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.questions ADD CONSTRAINT questions_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE;
ALTER TABLE public.questions ADD CONSTRAINT questions_pkey PRIMARY KEY (id);
ALTER TABLE public.questions ADD CONSTRAINT questions_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.quiz_sessions ADD CONSTRAINT quiz_sessions_pkey PRIMARY KEY (id);
ALTER TABLE public.quiz_sessions ADD CONSTRAINT quiz_sessions_quiz_id_fkey FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE;
ALTER TABLE public.quiz_sessions ADD CONSTRAINT quiz_sessions_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.quizzes ADD CONSTRAINT quizzes_course_id_fkey FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE public.quizzes ADD CONSTRAINT quizzes_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE SET NULL;
ALTER TABLE public.quizzes ADD CONSTRAINT quizzes_pkey PRIMARY KEY (id);
ALTER TABLE public.settings ADD CONSTRAINT settings_id_check CHECK ((id = 1));
ALTER TABLE public.settings ADD CONSTRAINT settings_pkey PRIMARY KEY (id);
ALTER TABLE public.staff ADD CONSTRAINT staff_pkey PRIMARY KEY (user_id);
ALTER TABLE public.staff ADD CONSTRAINT staff_role_check CHECK ((role = ANY (ARRAY['assistant'::text, 'moderator'::text])));
ALTER TABLE public.staff ADD CONSTRAINT staff_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.submissions ADD CONSTRAINT submissions_homework_id_fkey FOREIGN KEY (homework_id) REFERENCES homework(id) ON DELETE CASCADE;
ALTER TABLE public.submissions ADD CONSTRAINT submissions_pkey PRIMARY KEY (id);
ALTER TABLE public.submissions ADD CONSTRAINT submissions_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public.submissions ADD CONSTRAINT submissions_student_id_homework_id_key UNIQUE (student_id, homework_id);
ALTER TABLE public.user_sessions ADD CONSTRAINT user_sessions_pkey PRIMARY KEY (user_id);
ALTER TABLE public.user_sessions ADD CONSTRAINT user_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- ===== الفهارس =====
CREATE UNIQUE INDEX activity_pkey ON public.activity USING btree (id);
CREATE UNIQUE INDEX announcements_pkey ON public.announcements USING btree (id);
CREATE UNIQUE INDEX attempts_pkey ON public.attempts USING btree (id);
CREATE UNIQUE INDEX attendance_course_id_student_id_day_key ON public.attendance USING btree (course_id, student_id, day);
CREATE UNIQUE INDEX attendance_pkey ON public.attendance USING btree (id);
CREATE UNIQUE INDEX certificates_pkey ON public.certificates USING btree (code);
CREATE UNIQUE INDEX certificates_student_id_course_id_key ON public.certificates USING btree (student_id, course_id);
CREATE UNIQUE INDEX codes_pkey ON public.codes USING btree (code);
CREATE UNIQUE INDEX courses_pkey ON public.courses USING btree (id);
CREATE UNIQUE INDEX enrollments_pkey ON public.enrollments USING btree (student_id, course_id);
CREATE UNIQUE INDEX homework_pkey ON public.homework USING btree (id);
CREATE UNIQUE INDEX lesson_comments_pkey ON public.lesson_comments USING btree (id);
CREATE UNIQUE INDEX lessons_pkey ON public.lessons USING btree (id);
CREATE UNIQUE INDEX orders_pkey ON public.orders USING btree (id);
CREATE UNIQUE INDEX owner_claim_pkey ON public.owner_claim USING btree (phone);
CREATE UNIQUE INDEX payment_requests_pkey ON public.payment_requests USING btree (id);
CREATE UNIQUE INDEX products_pkey ON public.products USING btree (id);
CREATE UNIQUE INDEX profiles_phone_key ON public.profiles USING btree (phone);
CREATE UNIQUE INDEX profiles_pkey ON public.profiles USING btree (id);
CREATE UNIQUE INDEX progress_pkey ON public.progress USING btree (student_id, lesson_id);
CREATE UNIQUE INDEX questions_pkey ON public.questions USING btree (id);
CREATE UNIQUE INDEX quiz_sessions_pkey ON public.quiz_sessions USING btree (id);
CREATE UNIQUE INDEX quizzes_pkey ON public.quizzes USING btree (id);
CREATE UNIQUE INDEX settings_pkey ON public.settings USING btree (id);
CREATE UNIQUE INDEX staff_pkey ON public.staff USING btree (user_id);
CREATE UNIQUE INDEX submissions_pkey ON public.submissions USING btree (id);
CREATE UNIQUE INDEX submissions_student_id_homework_id_key ON public.submissions USING btree (student_id, homework_id);
CREATE UNIQUE INDEX user_sessions_pkey ON public.user_sessions USING btree (user_id);

-- ===== تفعيل RLS =====
ALTER TABLE public.activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.code_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_claim ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;

-- ===== السياسات =====
CREATE POLICY p_act_r ON public.activity FOR SELECT TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_act_w ON public.activity FOR INSERT TO public USING (true) WITH CHECK ((student_id = auth.uid()));
CREATE POLICY p_ann_r ON public.announcements FOR SELECT TO public USING (true);
CREATE POLICY p_ann_w ON public.announcements FOR ALL TO public USING (is_teacher()) WITH CHECK (is_teacher());
CREATE POLICY p_att_r ON public.attempts FOR SELECT TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_att3_r ON public.attendance FOR SELECT TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_cert_r ON public.certificates FOR SELECT TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_codes_d ON public.codes FOR DELETE TO public USING (is_teacher());
CREATE POLICY p_codes_i ON public.codes FOR INSERT TO public USING (true) WITH CHECK (is_assistant());
CREATE POLICY p_codes_r ON public.codes FOR SELECT TO public USING (is_assistant());
CREATE POLICY p_codes_u ON public.codes FOR UPDATE TO public USING (is_teacher());
CREATE POLICY p_courses_r ON public.courses FOR SELECT TO public USING (true);
CREATE POLICY p_courses_w ON public.courses FOR ALL TO public USING (is_teacher()) WITH CHECK (is_teacher());
CREATE POLICY p_enr_r ON public.enrollments FOR SELECT TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_hw_r ON public.homework FOR SELECT TO public USING (true);
CREATE POLICY p_hw_w ON public.homework FOR ALL TO public USING (is_teacher()) WITH CHECK (is_teacher());
CREATE POLICY p_com_d ON public.lesson_comments FOR DELETE TO public USING (((student_id = auth.uid()) OR is_staff()));
CREATE POLICY p_com_r ON public.lesson_comments FOR SELECT TO public USING (((student_id = auth.uid()) OR is_staff()));
CREATE POLICY p_com_u ON public.lesson_comments FOR UPDATE TO public USING (is_staff());
CREATE POLICY p_lessons_r ON public.lessons FOR SELECT TO public USING ((free OR has_access(course_id)));
CREATE POLICY p_lessons_w ON public.lessons FOR ALL TO public USING (is_teacher()) WITH CHECK (is_teacher());
CREATE POLICY p_ord_r ON public.orders FOR SELECT TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_pay_r ON public.payment_requests FOR SELECT TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_prod_r ON public.products FOR SELECT TO public USING ((active OR is_teacher()));
CREATE POLICY p_prod_w ON public.products FOR ALL TO public USING (is_teacher()) WITH CHECK (is_teacher());
CREATE POLICY p_prof_r ON public.profiles FOR SELECT TO public USING (((id = auth.uid()) OR is_teacher()));
CREATE POLICY p_prog_d ON public.progress FOR DELETE TO public USING ((student_id = auth.uid()));
CREATE POLICY p_prog_r ON public.progress FOR SELECT TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_prog_w ON public.progress FOR INSERT TO public USING (true) WITH CHECK ((student_id = auth.uid()));
CREATE POLICY p_q_r ON public.questions FOR SELECT TO public USING (((student_id = auth.uid()) OR is_staff()));
CREATE POLICY p_q_t ON public.questions FOR UPDATE TO public USING (is_staff());
CREATE POLICY p_q_w ON public.questions FOR INSERT TO public USING (true) WITH CHECK ((student_id = auth.uid()));
CREATE POLICY p_quiz_r ON public.quizzes FOR SELECT TO public USING (is_staff());
CREATE POLICY p_quiz_w ON public.quizzes FOR ALL TO public USING (is_teacher()) WITH CHECK (is_teacher());
CREATE POLICY p_set_r ON public.settings FOR SELECT TO public USING (true);
CREATE POLICY p_set_w ON public.settings FOR UPDATE TO public USING (is_teacher());
CREATE POLICY p_staff_r ON public.staff FOR SELECT TO public USING ((is_teacher() OR (user_id = auth.uid())));
CREATE POLICY p_sub_r ON public.submissions FOR SELECT TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_sub_u ON public.submissions FOR UPDATE TO public USING (((student_id = auth.uid()) OR is_assistant()));
CREATE POLICY p_sub_w ON public.submissions FOR INSERT TO public USING (true) WITH CHECK ((student_id = auth.uid()));

-- ===== الدوال =====

CREATE OR REPLACE FUNCTION public.add_staff(p_phone text, p_role text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare u uuid;
begin
  if not is_teacher() then raise exception 'المالك بس يقدر يضيف فريق'; end if;
  if p_role not in ('assistant','moderator') then raise exception 'دور غير صالح'; end if;
  select id into u from profiles where phone=regexp_replace(coalesce(p_phone,''),'\D','','g') and is_teacher=false;
  if not found then raise exception 'مفيش حساب بالرقم ده. لازم يسجل في المنصة الأول'; end if;
  insert into staff(user_id,role) values(u,p_role) on conflict(user_id) do update set role=excluded.role;
end $function$


CREATE OR REPLACE FUNCTION public.attendance_sheet(p_course uuid, p_day date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('student_id',p.id,'name',p.name,'phone',p.phone,'status',a.status,'note',coalesce(a.note,'')) order by p.name),'[]')
    from profiles p join enrollments e on e.student_id=p.id and e.course_id=p_course and (e.expires_at is null or e.expires_at>now())
    left join attendance a on a.student_id=p.id and a.course_id=p_course and a.day=p_day where p.is_teacher=false);
end $function$


CREATE OR REPLACE FUNCTION public.attendance_summary(p_course uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('student_id',p.id,'name',p.name,'present',x.pr,'late',x.lt,'absent',x.ab) order by p.name),'[]')
    from profiles p join (select student_id, count(*) filter (where status='present') pr, count(*) filter (where status='late') lt, count(*) filter (where status='absent') ab from attendance where course_id=p_course group by student_id) x on x.student_id=p.id);
end $function$


CREATE OR REPLACE FUNCTION public.claim_session(p_key text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if length(coalesce(p_key,''))<16 then raise exception 'مفتاح غير صالح'; end if;
  insert into user_sessions(user_id,session_key) values(auth.uid(),p_key)
  on conflict(user_id) do update set session_key=excluded.session_key, updated_at=now();
end $function$


CREATE OR REPLACE FUNCTION public.course_quizzes(p_course uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce(jsonb_agg(jsonb_build_object('id',z.id,'title',z.title,'lesson_id',z.lesson_id,'course_id',z.course_id,'minutes',z.minutes,
    'n',jsonb_array_length(z.questions),'max_attempts',z.max_attempts) order by z.title),'[]') from quizzes z where z.course_id=p_course $function$


CREATE OR REPLACE FUNCTION public.decide_payment(p_id uuid, p_approve boolean, p_days integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r payment_requests;
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  select * into r from payment_requests where id=p_id and status='pending' for update; if not found then raise exception 'الطلب ده اتقرر قبل كده'; end if;
  if p_approve then perform grant_access(r.student_id,r.course_id,p_days); end if;
  update payment_requests set status=case when p_approve then 'approved' else 'rejected' end, decided_at=now() where id=p_id;
end $function$


CREATE OR REPLACE FUNCTION public.grant_access(p_student uuid, p_course uuid, p_days integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  insert into enrollments(student_id,course_id,expires_at) values(p_student,p_course,case when p_days is null or p_days<=0 then null else now()+make_interval(days=>p_days) end)
  on conflict(student_id,course_id) do update set expires_at=excluded.expires_at;
end $function$


CREATE OR REPLACE FUNCTION public.guard_question_answer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin if not is_staff() and tg_op='INSERT' then new.answer:=''; end if; return new; end $function$


CREATE OR REPLACE FUNCTION public.guard_teacher_fields()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_assistant() then
    if tg_table_name='submissions' then
      if tg_op='INSERT' then new.grade:=''; new.comment:=''; else new.grade:=old.grade; new.comment:=old.comment; new.student_id:=old.student_id; new.homework_id:=old.homework_id; end if;
    elsif tg_table_name='questions' then
      if tg_op='INSERT' then new.answer:=''; end if;
    end if;
  end if;
  return new;
end $function$


CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare ph text; claimed boolean:=false;
begin
  ph:=left(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'\D','','g'),15);
  if ph<>'' then
    delete from owner_claim where phone=ph returning true into claimed;
  end if;
  insert into profiles(id,name,phone,is_teacher,parent_token)
  values(new.id, left(coalesce(nullif(new.raw_user_meta_data->>'name',''),'طالب'),80), ph, coalesce(claimed,false), replace(gen_random_uuid()::text,'-',''))
  on conflict (id) do update set name=excluded.name, phone=excluded.phone, is_teacher=profiles.is_teacher or coalesce(claimed,false);
  return new;
end $function$


CREATE OR REPLACE FUNCTION public.has_access(cid uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if is_staff() then return true; end if;
  if auth.uid() is null or not session_ok() then return false; end if;
  return exists(select 1 from courses c where c.id=cid and c.is_free)
      or exists(select 1 from enrollments e where e.student_id=auth.uid() and e.course_id=cid and (e.expires_at is null or e.expires_at>now()));
end $function$


CREATE OR REPLACE FUNCTION public.is_assistant()
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ begin return is_teacher() or exists(select 1 from public.staff s where s.user_id=auth.uid() and s.role='assistant'); end $function$


CREATE OR REPLACE FUNCTION public.is_staff()
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ begin return is_teacher() or exists(select 1 from public.staff s where s.user_id=auth.uid()); end $function$


CREATE OR REPLACE FUNCTION public.is_teacher()
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ begin return coalesce((select p.is_teacher from public.profiles p where p.id=auth.uid()),false); end $function$


CREATE OR REPLACE FUNCTION public.issue_certificate(p_course uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare total int; done int; c text;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if not has_access(p_course) then raise exception 'لازم تفعّل الكورس الأول'; end if;
  select code into c from certificates where student_id=auth.uid() and course_id=p_course;
  if found then return c; end if;
  select count(*) into total from lessons where course_id=p_course;
  select count(*) into done from progress pr join lessons l on l.id=pr.lesson_id where pr.student_id=auth.uid() and l.course_id=p_course;
  if total=0 or done<total then raise exception 'لازم تخلص كل الدروس الأول'; end if;
  c:='C-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
  insert into certificates(code,student_id,course_id) values(c,auth.uid(),p_course);
  return c;
end $function$


CREATE OR REPLACE FUNCTION public.leaderboard()
 RETURNS TABLE(name text, points bigint)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select split_part(p.name,' ',1)||' '||split_part(p.name,' ',2), (coalesce(a.s,0)+coalesce(g.c,0)*10)::bigint
  from profiles p
  left join (select student_id,sum(best) s from (select student_id,quiz_id,max(round(100.0*score/nullif(total,0))) best from attempts group by 1,2) x group by 1) a on a.student_id=p.id
  left join (select student_id,count(*) c from progress group by 1) g on g.student_id=p.id
  where p.is_teacher=false and (coalesce(a.s,0)+coalesce(g.c,0))>0
  order by 2 desc limit 10 $function$


CREATE OR REPLACE FUNCTION public.list_comments(p_lesson uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare cid uuid;
begin
  select course_id into cid from lessons where id=p_lesson;
  if not has_access(cid) then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'parent_id',c.parent_id,'body',c.body,'hidden',c.hidden,'at',(extract(epoch from c.created_at)*1000)::bigint,
      'author',case when exists(select 1 from staff s where s.user_id=c.student_id) or p.is_teacher then 'فريق المدرس' else split_part(p.name,' ',1) end,
      'staff',(exists(select 1 from staff s where s.user_id=c.student_id) or p.is_teacher),'mine',c.student_id=auth.uid()) order by c.created_at),'[]')
    from lesson_comments c join profiles p on p.id=c.student_id
    where c.lesson_id=p_lesson and (not c.hidden or is_staff() or c.student_id=auth.uid()));
end $function$


CREATE OR REPLACE FUNCTION public.list_staff()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_teacher() then raise exception 'المالك بس'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('user_id',s.user_id,'name',p.name,'phone',p.phone,'role',s.role)),'[]') from staff s join profiles p on p.id=s.user_id);
end $function$


CREATE OR REPLACE FUNCTION public.mark_attendance(p_course uuid, p_day date, p_marks jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare m jsonb; n int:=0;
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  if p_day is null or p_day>current_date+1 then raise exception 'تاريخ غير صالح'; end if;
  for m in select * from jsonb_array_elements(coalesce(p_marks,'[]'::jsonb)) loop
    if (m->>'status') not in ('present','late','absent') then continue; end if;
    insert into attendance(course_id,student_id,day,status,note) values(p_course,(m->>'student_id')::uuid,p_day,m->>'status',left(coalesce(m->>'note',''),120))
    on conflict(course_id,student_id,day) do update set status=excluded.status, note=excluded.note;
    n:=n+1;
  end loop;
  return n;
end $function$


CREATE OR REPLACE FUNCTION public.moderate_comment(p_id uuid, p_hidden boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin if not is_staff() then raise exception 'مش مسموح'; end if; update lesson_comments set hidden=p_hidden where id=p_id; end $function$


CREATE OR REPLACE FUNCTION public.my_role()
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r text;
begin
  if is_teacher() then return 'owner'; end if;
  select role into r from staff where user_id=auth.uid(); return coalesce(r,'student');
end $function$


CREATE OR REPLACE FUNCTION public.parent_report(p_token text)
 RETURNS jsonb
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select jsonb_build_object('student',jsonb_build_object('name',p.name),
   'enrollments',(select coalesce(jsonb_agg(jsonb_build_object('course_id',course_id)),'[]') from enrollments where student_id=p.id),
   'progress',(select coalesce(jsonb_agg(jsonb_build_object('lesson_id',lesson_id)),'[]') from progress where student_id=p.id),
   'attempts',(select coalesce(jsonb_agg(jsonb_build_object('quiz_id',quiz_id,'score',score,'total',total,'at',(extract(epoch from at)*1000)::bigint)),'[]') from attempts where student_id=p.id),
   'activity',(select coalesce(jsonb_agg(jsonb_build_object('at',(extract(epoch from at)*1000)::bigint)),'[]') from activity where student_id=p.id),
   'submissions',(select coalesce(jsonb_agg(jsonb_build_object('hw',h.title,'grade',sb.grade)),'[]') from submissions sb join homework h on h.id=sb.homework_id where sb.student_id=p.id),
   'courses',(select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'title',c.title)),'[]') from courses c where c.id in (select course_id from enrollments where student_id=p.id)),
   'lessons',(select coalesce(jsonb_agg(jsonb_build_object('id',l.id,'course_id',l.course_id)),'[]') from lessons l where l.course_id in (select course_id from enrollments where student_id=p.id)),
   'quizzes',(select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'title',q.title)),'[]') from quizzes q where q.course_id in (select course_id from enrollments where student_id=p.id)))
  from profiles p where p.parent_token=p_token $function$


CREATE OR REPLACE FUNCTION public.place_order(p_product uuid, p_phone text, p_address text, p_note text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare n int; id uuid;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if not exists(select 1 from products where products.id=p_product and active) then raise exception 'المنتج مش متاح'; end if;
  if length(regexp_replace(coalesce(p_phone,''),'\D','','g'))<10 then raise exception 'اكتب رقم موبايل صحيح'; end if;
  select count(*) into n from orders where student_id=auth.uid() and created_at>now()-interval '1 day';
  if n>=5 then raise exception 'طلبات كتير النهاردة'; end if;
  insert into orders(student_id,product_id,phone,address,note) values(auth.uid(),p_product,left(p_phone,20),left(coalesce(p_address,''),200),left(coalesce(p_note,''),200)) returning orders.id into id;
  return id;
end $function$


CREATE OR REPLACE FUNCTION public.post_comment(p_lesson uuid, p_body text, p_parent uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare cid uuid; n int; new_id uuid;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  select course_id into cid from lessons where id=p_lesson; if not found then raise exception 'الدرس مش موجود'; end if;
  if not has_access(cid) then raise exception 'لازم تفعّل الكورس الأول'; end if;
  if not is_staff() then
    select count(*) into n from lesson_comments where student_id=auth.uid() and created_at>now()-interval '1 hour';
    if n>=10 then raise exception 'تعليقات كتير، استنى شوية'; end if;
  end if;
  insert into lesson_comments(lesson_id,student_id,parent_id,body) values(p_lesson,auth.uid(),p_parent,left(trim(p_body),500)) returning lesson_comments.id into new_id;
  return new_id;
end $function$


CREATE OR REPLACE FUNCTION public.quiz_info(p_quiz uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare z quizzes; used int;
begin
  select * into z from quizzes where id=p_quiz; if not found then return null; end if;
  select count(*) into used from quiz_sessions where quiz_id=p_quiz and student_id=auth.uid() and submitted_at is not null;
  return jsonb_build_object('id',z.id,'title',z.title,'course_id',z.course_id,'lesson_id',z.lesson_id,'minutes',z.minutes,
    'questions',case when z.bank_size>0 and z.bank_size<jsonb_array_length(z.questions) then z.bank_size else jsonb_array_length(z.questions) end,
    'max_attempts',z.max_attempts,'attempts_used',used,'pass_mark',z.pass_mark,
    'opens_at',(extract(epoch from z.opens_at)*1000)::bigint,'closes_at',(extract(epoch from z.closes_at)*1000)::bigint,'access',has_access(z.course_id));
end $function$


CREATE OR REPLACE FUNCTION public.redeem_code(p_code text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare k codes; n int; cid uuid; exp timestamptz;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  select count(*) into n from code_attempts where user_id=auth.uid() and at>now()-interval '1 hour';
  if n>=10 then raise exception 'محاولات كتير، جرب بعد ساعة'; end if;
  select * into k from codes where code=upper(trim(p_code)) for update;
  if not found or k.used_by is not null or (k.valid_until is not null and k.valid_until<now()) then
    insert into code_attempts(user_id) values(auth.uid());
    raise exception 'الكود غلط أو اتستخدم قبل كده أو انتهت صلاحيته';
  end if;
  update codes set used_by=auth.uid(), used_at=now() where code=k.code;
  exp := case when k.days is null then null else now()+make_interval(days=>k.days) end;
  foreach cid in array (array[k.course_id]||k.extra_courses) loop
    insert into enrollments(student_id,course_id,expires_at) values(auth.uid(),cid,exp)
    on conflict(student_id,course_id) do update set expires_at=case when enrollments.expires_at is null or excluded.expires_at is null then null else greatest(enrollments.expires_at,excluded.expires_at) end;
  end loop;
  return k.course_id;
end $function$


CREATE OR REPLACE FUNCTION public.remove_staff(p_user uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin if not is_teacher() then raise exception 'المالك بس'; end if; delete from staff where user_id=p_user; end $function$


CREATE OR REPLACE FUNCTION public.request_payment(p_course uuid, p_reference text, p_amount text, p_note text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare id uuid; n int;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if length(trim(coalesce(p_reference,'')))<3 then raise exception 'اكتب رقم أو مرجع التحويل'; end if;
  select count(*) into n from payment_requests where student_id=auth.uid() and created_at>now()-interval '1 day';
  if n>=5 then raise exception 'طلبات كتير النهاردة، استنى الرد'; end if;
  insert into payment_requests(student_id,course_id,reference,amount,note) values(auth.uid(),p_course,left(p_reference,80),left(coalesce(p_amount,''),40),left(coalesce(p_note,''),200)) returning payment_requests.id into id;
  return id;
end $function$


CREATE OR REPLACE FUNCTION public.revoke_access(p_student uuid, p_course uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin if not is_assistant() then raise exception 'مش مسموح'; end if; delete from enrollments where student_id=p_student and course_id=p_course; end $function$


CREATE OR REPLACE FUNCTION public.rotate_parent_token()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare t text := replace(gen_random_uuid()::text,'-','');
begin update profiles set parent_token=t where id=auth.uid(); return t; end $function$


CREATE OR REPLACE FUNCTION public.session_ok()
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare k text; h text;
begin
  select session_key into k from user_sessions where user_id=auth.uid();
  if k is null then return true; end if;
  begin h:=(current_setting('request.headers',true))::json->>'x-session-key'; exception when others then h:=null; end;
  return h is not null and h=k;
end $function$


CREATE OR REPLACE FUNCTION public.session_valid()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select session_ok() $function$


CREATE OR REPLACE FUNCTION public.set_order_status(p_id uuid, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  if p_status not in ('new','confirmed','delivered','cancelled') then raise exception 'حالة غير صالحة'; end if;
  update orders set status=p_status where id=p_id;
end $function$


CREATE OR REPLACE FUNCTION public.staff_analytics()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r jsonb;
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  select jsonb_build_object(
    'students',(select count(*) from profiles p where p.is_teacher=false and not exists(select 1 from staff s where s.user_id=p.id)),
    'new_7d',(select count(*) from profiles p where p.is_teacher=false and p.created_at>now()-interval '7 days'),
    'active_7d',(select count(distinct student_id) from activity where at>now()-interval '7 days'),
    'pending_payments',(select count(*) from payment_requests where status='pending'),
    'new_orders',(select count(*) from orders where status='new'),
    'courses',(select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'title',c.title,'enrolled',(select count(*) from enrollments e where e.course_id=c.id and (e.expires_at is null or e.expires_at>now())),'lessons',(select count(*) from lessons l where l.course_id=c.id)) order by c.ord,c.title),'[]') from courses c),
    'lessons',(select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('id',l.id,'title',l.title,'course',c.title,'views',(select count(*) from activity a where a.lesson_id=l.id),'done',(select count(*) from progress pr where pr.lesson_id=l.id)) x from lessons l join courses c on c.id=l.course_id order by (select count(*) from activity a where a.lesson_id=l.id) desc limit 10) t),
    'quizzes',(select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('id',z.id,'title',z.title,'attempts',count(a.id),'avg',coalesce(round(avg(100.0*a.score/greatest(a.total,1))),0)) x from quizzes z left join attempts a on a.quiz_id=z.id group by z.id,z.title order by count(a.id) desc limit 10) t),
    'at_risk',(select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('id',p.id,'name',p.name,'phone',p.phone,'last',(select (extract(epoch from max(a.at))*1000)::bigint from activity a where a.student_id=p.id)) x from profiles p where p.is_teacher=false and exists(select 1 from enrollments e where e.student_id=p.id and (e.expires_at is null or e.expires_at>now())) and not exists(select 1 from activity a where a.student_id=p.id and a.at>now()-interval '14 days') order by p.name limit 30) t),
    'top',(select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('name',q.name,'points',q.pts) x from (select p.name,(select count(*) from progress pr where pr.student_id=p.id)*10+coalesce((select sum(100*a.score/greatest(a.total,1)) from attempts a where a.student_id=p.id),0) pts from profiles p where p.is_teacher=false) q order by q.pts desc limit 5) t)
  ) into r;
  return r;
end $function$


CREATE OR REPLACE FUNCTION public.staff_orders()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'student',p.name,'product',pr.title,'price',pr.price,'phone',o.phone,'address',o.address,'note',o.note,'status',o.status,'at',(extract(epoch from o.created_at)*1000)::bigint) order by o.created_at desc),'[]')
    from orders o join profiles p on p.id=o.student_id join products pr on pr.id=o.product_id);
end $function$


CREATE OR REPLACE FUNCTION public.staff_payments()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'student',p.name,'phone',p.phone,'course',c.title,'course_id',r.course_id,'amount',r.amount,'reference',r.reference,'note',r.note,'status',r.status,'at',(extract(epoch from r.created_at)*1000)::bigint) order by r.created_at desc),'[]')
    from payment_requests r join profiles p on p.id=r.student_id join courses c on c.id=r.course_id);
end $function$


CREATE OR REPLACE FUNCTION public.staff_questions()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_staff() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'student',p.name,'lesson',l.title,'text',q.text,'answer',q.answer,'at',(extract(epoch from q.at)*1000)::bigint) order by q.at),'[]')
    from questions q join profiles p on p.id=q.student_id left join lessons l on l.id=q.lesson_id);
end $function$


CREATE OR REPLACE FUNCTION public.staff_students()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'phone',p.phone,'parent_phone',p.parent_phone,'grade',p.grade,'governorate',p.governorate,'created_at',(extract(epoch from p.created_at)*1000)::bigint) order by p.created_at desc),'[]')
    from profiles p where p.is_teacher=false and not exists(select 1 from staff s where s.user_id=p.id));
end $function$


CREATE OR REPLACE FUNCTION public.start_quiz(p_quiz uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare z quizzes; used int; s quiz_sessions; total int; take int; idx int[]; perms jsonb:='[]'::jsonb; pos int; oc int; pm int[]; qs jsonb:='[]'::jsonb; q jsonb; opts jsonb; j int;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  select * into z from quizzes where id=p_quiz; if not found then raise exception 'الكويز مش موجود'; end if;
  if not has_access(z.course_id) then raise exception 'لازم تفعّل الكورس الأول'; end if;
  if not is_staff() then
    if z.opens_at is not null and z.opens_at>now() then raise exception 'الكويز لسه ما اتفتحش'; end if;
    if z.closes_at is not null and z.closes_at<now() then raise exception 'الكويز اتقفل'; end if;
  end if;
  select * into s from quiz_sessions where quiz_id=p_quiz and student_id=auth.uid() and submitted_at is null
     and (z.minutes=0 or started_at+make_interval(mins=>z.minutes)>now()) order by started_at desc limit 1;
  if not found then
    select count(*) into used from quiz_sessions where quiz_id=p_quiz and student_id=auth.uid() and submitted_at is not null;
    if z.max_attempts>0 and used>=z.max_attempts and not is_staff() then raise exception 'خلصت محاولاتك في الكويز ده'; end if;
    total:=jsonb_array_length(z.questions);
    if total=0 then raise exception 'الكويز فاضي'; end if;
    take:=case when z.bank_size>0 and z.bank_size<total then z.bank_size else total end;
    if take<total then select array_agg(i) into idx from (select i from generate_series(0,total-1) i order by random() limit take) x;
    else select array_agg(i order by i) into idx from generate_series(0,total-1) i; end if;
    for pos in 1..array_length(idx,1) loop
      oc:=jsonb_array_length(z.questions->idx[pos]->'options');
      select array_agg(o order by random()) into pm from generate_series(0,oc-1) o;
      perms:=perms||jsonb_build_array(to_jsonb(pm));
    end loop;
    insert into quiz_sessions(quiz_id,student_id,qidx,perms,total) values(p_quiz,auth.uid(),idx,perms,array_length(idx,1)) returning * into s;
  end if;
  for pos in 1..array_length(s.qidx,1) loop
    q:=z.questions->s.qidx[pos]; opts:='[]'::jsonb;
    for j in 0..jsonb_array_length(s.perms->(pos-1))-1 loop
      opts:=opts||jsonb_build_array(q->'options'->((s.perms->(pos-1)->>j)::int));
    end loop;
    qs:=qs||jsonb_build_array(jsonb_build_object('q',q->'q','img',coalesce(q->'img','null'::jsonb),'options',opts));
  end loop;
  return jsonb_build_object('session_id',s.id,'title',z.title,'minutes',z.minutes,'pass_mark',z.pass_mark,'course_id',z.course_id,
    'started_at',(extract(epoch from s.started_at)*1000)::bigint,'now',(extract(epoch from now())*1000)::bigint,'questions',qs);
end $function$


CREATE OR REPLACE FUNCTION public.submit_quiz(p_session uuid, p_answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare s quiz_sessions; z quizzes; pos int; a int; orig int; sc int:=0; tot int; rev jsonb:='[]'::jsonb; q jsonb; cdisp int; j int; pm jsonb;
begin
  select * into s from quiz_sessions where id=p_session and student_id=auth.uid() and submitted_at is null for update;
  if not found then raise exception 'الجلسة دي خلصت أو مش بتاعتك'; end if;
  select * into z from quizzes where id=s.quiz_id;
  if z.minutes>0 and now()>s.started_at+make_interval(mins=>z.minutes)+interval '60 seconds' then
    update quiz_sessions set submitted_at=now(), score=0, total=s.total where id=s.id;
    insert into attempts(student_id,quiz_id,score,total) values(auth.uid(),s.quiz_id,0,s.total);
    raise exception 'انتهى وقت الكويز';
  end if;
  tot:=s.total;
  for pos in 1..array_length(s.qidx,1) loop
    q:=z.questions->s.qidx[pos]; pm:=s.perms->(pos-1);
    a:=coalesce((p_answers->>(pos-1))::int,-1); cdisp:=-1;
    for j in 0..jsonb_array_length(pm)-1 loop
      if (pm->>j)::int=(q->>'answer')::int then cdisp:=j; end if;
    end loop;
    if a>=0 and a<jsonb_array_length(pm) then orig:=(pm->>a)::int; if orig=(q->>'answer')::int then sc:=sc+1; end if; end if;
    rev:=rev||jsonb_build_array(jsonb_build_object('correct',cdisp,'explanation',coalesce(q->>'explanation','')));
  end loop;
  update quiz_sessions set submitted_at=now(), score=sc where id=s.id;
  insert into attempts(student_id,quiz_id,score,total) values(auth.uid(),s.quiz_id,sc,tot);
  return jsonb_build_object('score',sc,'total',tot,'passed',(z.pass_mark=0 or (100*sc/greatest(tot,1))>=z.pass_mark),'pass_mark',z.pass_mark,'review',rev);
end $function$


CREATE OR REPLACE FUNCTION public.update_profile(p_name text, p_parent_phone text, p_grade text, p_gov text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if length(trim(coalesce(p_name,'')))<3 then raise exception 'اكتب اسمك الثلاثي'; end if;
  update profiles set name=left(trim(p_name),80), parent_phone=left(regexp_replace(coalesce(p_parent_phone,''),'\D','','g'),15), grade=left(coalesce(p_grade,''),40), governorate=left(coalesce(p_gov,''),40) where id=auth.uid();
end $function$


CREATE OR REPLACE FUNCTION public.verify_certificate(p_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r jsonb;
begin
  select jsonb_build_object('name',p.name,'course',co.title,'issued_at',(extract(epoch from c.issued_at)*1000)::bigint,'code',c.code) into r
    from certificates c join profiles p on p.id=c.student_id join courses co on co.id=c.course_id where c.code=upper(trim(coalesce(p_code,'')));
  return r;
end $function$


-- ===== التريجرز =====
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
CREATE TRIGGER zz_academy_new_user AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
CREATE TRIGGER guard_questions BEFORE INSERT ON public.questions FOR EACH ROW EXECUTE FUNCTION guard_question_answer();
CREATE TRIGGER tr_check_filters BEFORE INSERT OR UPDATE ON realtime.subscription FOR EACH ROW EXECUTE FUNCTION realtime.subscription_check_filters();
CREATE TRIGGER enforce_bucket_name_length_trigger BEFORE INSERT OR UPDATE OF name ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_bucket_name_length();
CREATE TRIGGER enforce_versioning_status_transition BEFORE UPDATE OF versioning_status ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_versioning_status_transition();
CREATE TRIGGER protect_active_lifecycle_states BEFORE DELETE ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_active_lifecycle_states();
CREATE TRIGGER protect_bucket_control_insert BEFORE INSERT ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_bucket_control_columns('service_role');
CREATE TRIGGER protect_bucket_control_update BEFORE UPDATE OF lifecycle_configuration, lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_bucket_control_columns();
CREATE TRIGGER protect_bucket_control_update_role AFTER UPDATE OF lifecycle_configuration, lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_bucket_lifecycle_service_role('service_role');
CREATE TRIGGER protect_buckets_delete BEFORE DELETE ON storage.buckets FOR EACH STATEMENT EXECUTE FUNCTION storage.protect_delete();
CREATE TRIGGER wake_lifecycle_on_policy_write AFTER INSERT OR UPDATE OF lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.wake_lifecycle_state();
CREATE TRIGGER wake_lifecycle_on_versioning_enable AFTER UPDATE OF versioning_status ON storage.buckets FOR EACH ROW WHEN ((new.lifecycle_configuration IS NOT NULL)) EXECUTE FUNCTION storage.wake_lifecycle_state();
CREATE TRIGGER protect_objects_delete BEFORE DELETE ON storage.objects FOR EACH STATEMENT EXECUTE FUNCTION storage.protect_delete();
CREATE TRIGGER update_objects_updated_at BEFORE UPDATE ON storage.objects FOR EACH ROW EXECUTE FUNCTION storage.update_updated_at_column();
CREATE TRIGGER guard_submissions BEFORE INSERT OR UPDATE ON public.submissions FOR EACH ROW EXECUTE FUNCTION guard_teacher_fields();

-- ===== الصلاحيات =====
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.activity TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.announcements TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.attempts TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.attendance TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.certificates TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.codes TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.courses TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.enrollments TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.homework TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.lesson_comments TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.lessons TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.orders TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.payment_requests TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.products TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.profiles TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.progress TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.questions TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.quizzes TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.settings TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.staff TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.submissions TO anon;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.activity TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.announcements TO authenticated;
GRANT REFERENCES, SELECT, TRIGGER, TRUNCATE ON public.attempts TO authenticated;
GRANT REFERENCES, SELECT, TRIGGER, TRUNCATE ON public.attendance TO authenticated;
GRANT REFERENCES, SELECT, TRIGGER, TRUNCATE ON public.certificates TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.codes TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.courses TO authenticated;
GRANT REFERENCES, SELECT, TRIGGER, TRUNCATE ON public.enrollments TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.homework TO authenticated;
GRANT DELETE, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.lesson_comments TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.lessons TO authenticated;
GRANT REFERENCES, SELECT, TRIGGER, TRUNCATE ON public.orders TO authenticated;
GRANT REFERENCES, SELECT, TRIGGER, TRUNCATE ON public.payment_requests TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.products TO authenticated;
GRANT REFERENCES, SELECT, TRIGGER, TRUNCATE ON public.profiles TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.progress TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.questions TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.quizzes TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.settings TO authenticated;
GRANT REFERENCES, SELECT, TRIGGER, TRUNCATE ON public.staff TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.submissions TO authenticated;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.activity TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.announcements TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.attempts TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.attendance TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.certificates TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.code_attempts TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.codes TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.courses TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.enrollments TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.homework TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.lesson_comments TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.lessons TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.orders TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.owner_claim TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.payment_requests TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.products TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.profiles TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.progress TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.questions TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.quiz_sessions TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.quizzes TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.settings TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.staff TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.submissions TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.user_sessions TO postgres;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.activity TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.announcements TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.attempts TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.attendance TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.certificates TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.code_attempts TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.codes TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.courses TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.enrollments TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.homework TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.lesson_comments TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.lessons TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.orders TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.owner_claim TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.payment_requests TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.products TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.profiles TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.progress TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.questions TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.quiz_sessions TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.quizzes TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.settings TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.staff TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.submissions TO service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.user_sessions TO service_role;
