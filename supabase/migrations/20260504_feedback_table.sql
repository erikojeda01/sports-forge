-- Feedback table for user-submitted bug reports and feature requests
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email TEXT,
  category TEXT DEFAULT 'bug',
  message TEXT NOT NULL,
  page TEXT,
  user_agent TEXT,
  timestamp TIMESTAMPTZ DEFAULT now(),
  resolved BOOLEAN DEFAULT false,
  admin_notes TEXT
);

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Users can insert their own feedback
CREATE POLICY "Users can submit feedback" ON public.feedback
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can view their own feedback
CREATE POLICY "Users can view own feedback" ON public.feedback
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Allow anonymous inserts too (in case user not logged in)
CREATE POLICY "Anon can submit feedback" ON public.feedback
  FOR INSERT TO anon
  WITH CHECK (true);
