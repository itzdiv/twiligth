-- Allow authenticated users to insert their own admin role
-- WARNING: This allows any authenticated user to assign themselves the 'admin' role.
-- Apply only if you intentionally want every signup to become admin.

CREATE POLICY "Users can insert their own admin role"
ON public.user_roles FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid() AND role = 'admin');
